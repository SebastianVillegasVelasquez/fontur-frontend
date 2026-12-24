import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { errorStatus } from '@/features/rag-ops/api/client.ts'
import {
  hasResults,
  latestByConfiguration,
  useCreateEvaluations,
  useDataset,
  useEvaluations,
  type Evaluation,
} from '@/features/rag-ops/api/evaluations.ts'
import { ConfigurationPicker } from '@/features/rag-ops/components/ConfigurationPicker.tsx'
import { GateBadge, RunStatusBadge } from '@/features/rag-ops/components/EvaluationBadges.tsx'
import { TrendChart } from '@/features/rag-ops/components/TrendChart.tsx'
import {
  Badge,
  Card,
  Cell,
  FormError,
  Loading,
  LoadError,
  Note,
  PageBody,
  PageHeader,
  PageTitle,
  Select,
  TableHead,
} from '@/features/rag-ops/components/ui.tsx'
import {
  formatDateTime,
  formatInt,
  formatRelative,
  formatScore,
} from '@/features/rag-ops/lib/format.ts'
import { METRIC, runCode } from '@/features/rag-ops/lib/labels.ts'

const METRIC_NAMES = Object.values(METRIC)

function NewEvaluation() {
  const { data: dataset, error, refetch } = useDataset()
  const [selected, setSelected] = useState<string[]>([])
  const [limit, setLimit] = useState<string | null>(null)
  const create = useCreateEvaluations()

  if (error || !dataset) {
    return (
      <Card title="Nueva evaluación">
        {error ? <LoadError error={error} onRetry={() => void refetch()} /> : <Loading />}
      </Card>
    )
  }

  const questions = limit === null ? dataset.question_count : Number(limit)
  const isValid =
    Number.isInteger(questions) && questions >= 1 && questions <= dataset.question_count
  const calls = questions * selected.length * dataset.llm_calls_per_question

  const submit = (event: FormEvent) => {
    event.preventDefault()
    create.mutate(
      {
        configuration_ids: selected,
        question_limit: questions === dataset.question_count ? null : questions,
      },
      { onSuccess: () => setSelected([]) },
    )
  }

  return (
    <Card title="Nueva evaluación">
      <form onSubmit={submit} className="flex flex-col gap-4 p-4">
        <p className="text-sm text-ink-body">
          Cada configuración responde las preguntas de referencia y el modelo del chat califica las
          respuestas.
        </p>
        <ConfigurationPicker
          legend="Configuraciones que se compararán"
          selected={selected}
          onChange={setSelected}
          onlyIndexed
        />
        <label className="flex items-center gap-2 text-sm text-ink">
          Preguntas
          <input
            type="number"
            min={1}
            max={dataset.question_count}
            required
            value={limit ?? dataset.question_count}
            onChange={(event) => setLimit(event.target.value)}
            className="h-8 w-20 rounded-lg border border-line-strong px-2"
          />
          <span className="text-ink-muted">de {formatInt(dataset.question_count)}</span>
        </label>
        {isValid && selected.length > 0 && (
          <p className="rounded-lg bg-warning-subtle px-3 py-2 text-sm text-warning">
            Hará unas {formatInt(calls)} llamadas al modelo y consume la misma cuota que usa el
            chat. Si la cuota se agota, la evaluación se puede completar después.
          </p>
        )}
        {create.error && (
          <FormError>
            {errorStatus(create.error) === 409
              ? 'Una de estas configuraciones ya se está evaluando.'
              : 'No se pudo iniciar la evaluación.'}
          </FormError>
        )}
        <Button
          type="submit"
          size="lg"
          className="self-start"
          disabled={create.isPending || !isValid || selected.length === 0}
        >
          Evaluar
        </Button>
      </form>
    </Card>
  )
}

const RunLink = ({ run }: { run: Evaluation }) => (
  <Link
    to={`/ops/evaluation/${run.id}`}
    className="font-mono text-[13px] underline underline-offset-2"
  >
    {runCode(run.id)}
  </Link>
)

function UnevenWarning({ runs }: { runs: Evaluation[] }) {
  const sets = new Set(runs.map((run) => `${run.dataset_version} ${run.question_count}`))
  if (sets.size < 2) return null
  return (
    <p className="border-t border-line px-4 py-3 text-xs text-warning">
      Estas evaluaciones no usaron las mismas preguntas, así que sus notas no son comparables entre
      sí.
    </p>
  )
}

function Comparison({ runs }: { runs: Evaluation[] }) {
  const latest = latestByConfiguration(runs)
  if (latest.length === 0) return <Note>Todavía no hay evaluaciones terminadas.</Note>
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-ink">
          <TableHead
            columns={['Configuración', 'Decisión', ...METRIC_NAMES, 'Preguntas', 'Evaluación']}
          />
          <tbody>
            {latest.map((run) => (
              <tr key={run.id} className="border-b border-line-subtle last:border-0">
                <Cell>
                  <span className="flex flex-wrap items-center gap-2 font-mono text-[13px]">
                    {run.configuration_id}
                    {run.is_production && <Badge tone="brand">Producción</Badge>}
                  </span>
                </Cell>
                <Cell>
                  <GateBadge gate={run.gate} />
                </Cell>
                {run.metrics.map((metric) => (
                  <Cell key={metric.key} className="whitespace-nowrap tabular-nums">
                    {formatScore(metric.value)}
                    {metric.passed === false && (
                      <span className="ml-1.5 text-xs text-warning">bajo umbral</span>
                    )}
                  </Cell>
                ))}
                <Cell className="tabular-nums">{formatInt(run.answered_count)}</Cell>
                <Cell>
                  <RunLink run={run} />
                </Cell>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <UnevenWarning runs={latest} />
    </>
  )
}

function Trend({ runs }: { runs: Evaluation[] }) {
  const configurations = latestByConfiguration(runs).map((run) => run.configuration_id)
  const [chosen, setChosen] = useState<string | null>(null)
  const configurationId = chosen ?? configurations[0]
  const series = runs
    .filter((run) => run.configuration_id === configurationId && hasResults(run))
    .reverse()

  return (
    <Card
      title="Evolución"
      action={
        configurations.length > 0 && (
          <Select
            aria-label="Configuración de la evolución"
            value={configurationId}
            onChange={(event) => setChosen(event.target.value)}
          >
            {configurations.map((id) => (
              <option key={id}>{id}</option>
            ))}
          </Select>
        )
      }
    >
      {series.length < 2 ? (
        <Note>Hacen falta al menos dos evaluaciones de la misma configuración.</Note>
      ) : (
        <>
          <div className="grid gap-6 p-4 lg:grid-cols-2">
            {series[0]!.metrics.map(({ key, threshold }) => (
              <TrendChart
                key={key}
                title={`${METRIC[key]} (umbral ${formatScore(threshold)})`}
                kind="line"
                max={1}
                threshold={threshold}
                format={formatScore}
                points={series.map((run) => ({
                  label: runCode(run.id),
                  detail: `${runCode(run.id)}, ${formatInt(run.answered_count)} preguntas`,
                  value: run.metrics.find((metric) => metric.key === key)?.value ?? null,
                }))}
              />
            ))}
          </div>
          <UnevenWarning runs={series} />
        </>
      )}
    </Card>
  )
}

function History({ runs }: { runs: Evaluation[] }) {
  if (runs.length === 0) return <Note>Todavía no hay evaluaciones.</Note>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-ink">
        <TableHead
          columns={['Evaluación', 'Configuración', 'Estado', 'Decisión', 'Preguntas', 'Creada']}
        />
        <tbody>
          {runs.map((run) => (
            <tr key={run.id} className="border-b border-line-subtle last:border-0">
              <Cell>
                <RunLink run={run} />
              </Cell>
              <Cell className="font-mono text-[13px]">{run.configuration_id}</Cell>
              <Cell>
                <RunStatusBadge run={run} />
              </Cell>
              <Cell>
                <GateBadge gate={run.gate} />
              </Cell>
              <Cell className="tabular-nums">{formatInt(run.question_count)}</Cell>
              <Cell className="whitespace-nowrap text-ink-muted">
                <time dateTime={run.created_at} title={formatDateTime(run.created_at)}>
                  {formatRelative(run.created_at)}
                </time>
              </Cell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const EvaluationPage = () => {
  const { data: runs, error, refetch } = useEvaluations()
  return (
    <>
      <PageHeader>
        <PageTitle>Evaluación</PageTitle>
      </PageHeader>
      <PageBody>
        {runs ? (
          <>
            <Card title="Comparación de configuraciones">
              <Comparison runs={runs} />
            </Card>
            <Trend runs={runs} />
          </>
        ) : (
          <Card title="Comparación de configuraciones">
            {error ? <LoadError error={error} onRetry={() => void refetch()} /> : <Loading />}
          </Card>
        )}
        <NewEvaluation />
        {runs && (
          <Card title="Historial de evaluaciones">
            <History runs={runs} />
          </Card>
        )}
      </PageBody>
    </>
  )
}

export default EvaluationPage
