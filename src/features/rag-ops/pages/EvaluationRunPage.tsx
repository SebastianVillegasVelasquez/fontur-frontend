import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { errorStatus, type Schemas } from '@/features/rag-ops/api/client.ts'
import {
  useCases,
  useEvaluation,
  useEvaluationAction,
  type Evaluation,
} from '@/features/rag-ops/api/evaluations.ts'
import { isActive } from '@/features/rag-ops/api/queries.ts'
import { GateBadge, RunStatusBadge } from '@/features/rag-ops/components/EvaluationBadges.tsx'
import { MetricTiles } from '@/features/rag-ops/components/MetricTiles.tsx'
import {
  Card,
  FormError,
  Loading,
  LoadError,
  Note,
  PageBody,
  PageHeader,
  PageTitle,
  Progress,
} from '@/features/rag-ops/components/ui.tsx'
import {
  elapsedMs,
  formatDateTime,
  formatDuration,
  formatInt,
  formatScore,
} from '@/features/rag-ops/lib/format.ts'
import { errorText, METRIC, runCode } from '@/features/rag-ops/lib/labels.ts'

function RunActions({ run }: { run: Evaluation }) {
  const cancel = useEvaluationAction(run.id, 'cancel')
  const retry = useEvaluationAction(run.id, 'retry')
  const failure = cancel.error ?? retry.error
  return (
    <>
      {failure && (
        <FormError>
          {retry.error && errorStatus(retry.error) === 409
            ? 'Las preguntas cambiaron: inicia una evaluación nueva.'
            : 'No se pudo completar la acción.'}
        </FormError>
      )}
      {isActive(run) ? (
        <Button
          variant="outline"
          onClick={() => cancel.mutate()}
          disabled={cancel.isPending || run.cancel_requested}
        >
          {run.cancel_requested ? 'Cancelando…' : 'Cancelar'}
        </Button>
      ) : (
        run.status !== 'completed' && (
          <Button onClick={() => retry.mutate()} disabled={retry.isPending}>
            Completar lo que falta
          </Button>
        )
      )}
    </>
  )
}

function RunResult({ run }: { run: Evaluation }) {
  return (
    <Card
      title="Resultado"
      action={
        <span className="flex gap-2">
          <RunStatusBadge run={run} />
          <GateBadge gate={run.gate} />
        </span>
      }
    >
      {isActive(run) && (
        <div className="flex flex-col gap-1.5 px-4 pt-4">
          <Progress value={run.answered_count / run.question_count} label="Preguntas evaluadas" />
          <p className="text-xs text-ink-muted">
            {formatInt(run.answered_count)} de {formatInt(run.question_count)} preguntas
          </p>
        </div>
      )}
      {run.error_code && (
        <div role="alert" className="m-4 mb-0 rounded-lg bg-danger-subtle p-3 text-sm text-danger">
          {errorText(run.error_code)}
        </div>
      )}
      {run.incomplete_count > 0 && (
        <p className="m-4 mb-0 rounded-lg bg-warning-subtle p-3 text-sm text-warning">
          Respuestas sin alguna métrica: {formatInt(run.incomplete_count)}. El promedio no las
          incluye.
        </p>
      )}
      <MetricTiles metrics={run.metrics} />
      <dl className="flex flex-wrap gap-x-8 gap-y-2 border-t border-line p-4 text-sm">
        {[
          ['Creada', formatDateTime(run.created_at)],
          ['Duración', formatDuration(elapsedMs(run))],
          ['Modelo', run.judge_model],
          ['Versión de las preguntas', run.dataset_version ?? 'sin registrar'],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-ink-muted">{label}</dt>
            <dd className="text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

type Case = Schemas['EvaluationCase']
const isWeak = (item: Case) => item.metrics.some(({ passed }) => passed !== true)

function CaseItem({ item }: { item: Case }) {
  return (
    <li className="border-b border-line-subtle last:border-0">
      <details>
        <summary className="cursor-pointer px-4 py-3 text-sm text-ink hover:bg-surface-hover">
          <span className="font-mono text-xs text-ink-muted">{item.question_id}</span>{' '}
          <span className="font-medium">{item.question}</span>
          <span className="mt-1 flex flex-wrap gap-x-4 text-xs text-ink-muted">
            {item.metrics.map(({ key, value, passed }) => (
              <span key={key} className={passed ? '' : 'font-semibold text-warning'}>
                {METRIC[key]} {value === null ? 'sin dato' : formatScore(value)}
                {passed === false && ' ↓'}
              </span>
            ))}
          </span>
        </summary>
        <div className="flex flex-col gap-4 px-4 pb-4 text-sm text-ink">
          {item.error && <p className="text-xs break-words text-danger">{item.error}</p>}
          <div className="grid gap-4 lg:grid-cols-2">
            {[
              ['Respuesta del RAG', item.answer],
              ['Respuesta de referencia', item.reference],
            ].map(([title, text]) => (
              <div key={title}>
                <h3 className="text-xs font-semibold text-ink-muted">{title}</h3>
                <p className="break-words whitespace-pre-wrap">{text}</p>
              </div>
            ))}
          </div>
          <div>
            <h3 className="text-xs font-semibold text-ink-muted">Chunks que recibió el modelo</h3>
            {item.contexts.length === 0 && <p>Ninguno.</p>}
            <ol className="flex flex-col gap-2">
              {item.contexts.map(({ source, text }, index) => (
                <li key={index} className="rounded-lg border border-line p-3">
                  {source && <p className="mb-1 text-xs break-all text-ink-muted">{source}</p>}
                  <p className="break-words whitespace-pre-wrap">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </details>
    </li>
  )
}

function Cases({ run }: { run: Evaluation }) {
  const { data, error, refetch } = useCases(run.id, run.answered_count)
  const [onlyWeak, setOnlyWeak] = useState(true)
  const shown = data?.filter((item) => !onlyWeak || isWeak(item))
  return (
    <Card
      title="Casos, del peor al mejor"
      action={
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            className="accent-brand"
            checked={onlyWeak}
            onChange={(event) => setOnlyWeak(event.target.checked)}
          />
          Solo los que no cumplen
        </label>
      }
    >
      {error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : !shown ? (
        <Loading />
      ) : shown.length === 0 ? (
        <Note>
          {data?.length ? 'Todos los casos cumplen los umbrales.' : 'Todavía no hay casos.'}
        </Note>
      ) : (
        <ul>
          {shown.map((item) => (
            <CaseItem key={item.question_id} item={item} />
          ))}
        </ul>
      )}
    </Card>
  )
}

const EvaluationRunPage = () => {
  const { data: run, error, refetch } = useEvaluation(Number(useParams().runId))
  return (
    <>
      <PageHeader actions={run && <RunActions run={run} />}>
        <Link to="/ops/evaluation" className="text-sm text-ink-muted underline underline-offset-2">
          Evaluación
        </Link>
        <PageTitle>{run ? `${runCode(run.id)} · ${run.configuration_id}` : 'Detalle'}</PageTitle>
      </PageHeader>
      <PageBody>
        {run ? (
          <>
            <RunResult run={run} />
            <Cases key={run.id} run={run} />
          </>
        ) : (
          <Card title="Evaluación">
            {error ? (
              errorStatus(error) === 404 || errorStatus(error) === 422 ? (
                <Note>Esta evaluación no existe.</Note>
              ) : (
                <LoadError error={error} onRetry={() => void refetch()} />
              )
            ) : (
              <Loading />
            )}
          </Card>
        )}
      </PageBody>
    </>
  )
}

export default EvaluationRunPage
