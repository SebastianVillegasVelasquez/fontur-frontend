import { useState } from 'react'
import { Link } from 'react-router'
import type { Schemas } from '@/features/rag-ops/api/client.ts'
import { hasResults, useEvaluations } from '@/features/rag-ops/api/evaluations.ts'
import { isActive, useJobs, useSummary, type TimeWindow } from '@/features/rag-ops/api/queries.ts'
import { IndexHealthCard } from '@/features/rag-ops/components/IndexHealthCard.tsx'
import { JobsTable } from '@/features/rag-ops/components/JobsTable.tsx'
import { MetricTiles } from '@/features/rag-ops/components/MetricTiles.tsx'
import { TrendChart } from '@/features/rag-ops/components/TrendChart.tsx'
import {
  Card,
  Loading,
  LoadError,
  Note,
  PageBody,
  PageHeader,
  PageTitle,
  Select,
} from '@/features/rag-ops/components/ui.tsx'
import {
  formatDay,
  formatDuration,
  formatInt,
  formatPercent,
  formatRelative,
} from '@/features/rag-ops/lib/format.ts'
import { runCode } from '@/features/rag-ops/lib/labels.ts'

const WINDOWS: Record<TimeWindow, string> = {
  '24h': 'últimas 24 horas',
  '7d': 'últimos 7 días',
  '30d': 'últimos 30 días',
  '90d': 'últimos 90 días',
}

const NO_DATA = 'Sin datos'

function toKpis(summary: Schemas['OpsSummary']) {
  const { source_documents, production, queries, feedback } = summary
  const period = WINDOWS[summary.window]
  return [
    {
      label: 'Documentos en el índice',
      value: formatInt(source_documents.total),
      hint: `${formatInt(source_documents.added_in_window)} nuevos, ${period}`,
    },
    {
      label: 'Chunks en producción',
      value: formatInt(production.chunk_count),
      hint: `configuraciones indexadas: ${summary.indexed_configuration_count}`,
    },
    {
      label: 'Consultas al chat',
      value: queries.total ? formatInt(queries.total) : NO_DATA,
      hint: `${formatInt(queries.failed)} con error · ${formatInt(queries.cancelled)} abandonadas`,
    },
    {
      label: 'Latencia p95',
      value: summary.latency_p95_ms === null ? NO_DATA : formatDuration(summary.latency_p95_ms),
      hint: 'hasta el final de la respuesta',
    },
    {
      label: 'Consultas sin contexto',
      value: summary.zero_result_rate === null ? NO_DATA : formatPercent(summary.zero_result_rate),
      hint: 'no se recuperó ningún chunk',
    },
    {
      label: 'Votos positivos',
      value: feedback.positive_rate === null ? NO_DATA : formatPercent(feedback.positive_rate),
      hint: `${formatInt(feedback.vote_count)} votos del laboratorio`,
    },
  ]
}

function Kpis({ summary }: { summary: Schemas['OpsSummary'] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-6">
      {toKpis(summary).map(({ label, value, hint }) => (
        <div
          key={label}
          className="flex flex-col gap-1 rounded-[10px] border border-line bg-surface p-4"
        >
          <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
          <dd
            className={
              value === NO_DATA ? 'py-1 text-lg text-ink-muted' : 'text-2xl font-semibold text-ink'
            }
          >
            {value}
          </dd>
          <dd className="text-xs text-ink-muted">{hint}</dd>
        </div>
      ))}
    </dl>
  )
}

function Usage({ summary }: { summary: Schemas['OpsSummary'] }) {
  if (summary.queries.total === 0) {
    return <Note>No hay consultas registradas en este periodo.</Note>
  }
  return (
    <div className="grid gap-6 p-4 lg:grid-cols-2">
      <TrendChart
        title="Consultas por día"
        kind="bars"
        format={formatInt}
        points={summary.daily.map((day) => ({ label: formatDay(day.day), value: day.queries }))}
      />
      <TrendChart
        title="Latencia p95 por día"
        kind="line"
        format={formatDuration}
        points={summary.daily.map((day) => ({
          label: formatDay(day.day),
          value: day.latency_p95_ms,
        }))}
      />
    </div>
  )
}

function LatestEvaluation() {
  const { data, error, refetch } = useEvaluations()
  const latest = data?.find((run) => run.is_production && hasResults(run))
  return (
    <Card
      title="Última evaluación del índice en producción"
      action={
        latest && (
          <span className="text-xs text-ink-muted">
            <Link to={`/ops/evaluation/${latest.id}`} className="underline underline-offset-2">
              {runCode(latest.id)}
            </Link>{' '}
            · {formatInt(latest.answered_count)} preguntas · {formatRelative(latest.created_at)}
          </span>
        )
      }
    >
      {error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <Loading />
      ) : latest ? (
        <MetricTiles metrics={latest.metrics} />
      ) : (
        <Note>Todavía no se ha evaluado.</Note>
      )}
    </Card>
  )
}

const SummaryPage = () => {
  const [window, setWindow] = useState<TimeWindow>('7d')
  const summary = useSummary(window)
  const { jobs, error, refetch } = useJobs(5)
  const isReconciling = jobs?.some((job) => job.kind === 'reconciliation' && isActive(job)) ?? false

  return (
    <>
      <PageHeader
        actions={
          <label className="flex items-center gap-2 text-sm text-ink-muted">
            Periodo
            <Select
              value={window}
              onChange={(event) => setWindow(event.target.value as TimeWindow)}
            >
              {Object.entries(WINDOWS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
        }
      >
        <PageTitle>Resumen</PageTitle>
      </PageHeader>
      <PageBody>
        {summary.data ? (
          <>
            <Kpis summary={summary.data} />
            <Card title="Uso del chat">
              <Usage summary={summary.data} />
            </Card>
          </>
        ) : (
          <Card title="Indicadores">
            {summary.error ? (
              <LoadError error={summary.error} onRetry={() => void summary.refetch()} />
            ) : (
              <Loading />
            )}
          </Card>
        )}
        <LatestEvaluation />
        <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card title="Trabajos recientes">
            {error ? (
              <LoadError error={error} onRetry={() => void refetch()} />
            ) : !jobs ? (
              <Loading />
            ) : jobs.length === 0 ? (
              <Note>Todavía no hay trabajos.</Note>
            ) : (
              <JobsTable jobs={jobs.slice(0, 5)} />
            )}
          </Card>
          <IndexHealthCard isReconciling={isReconciling} />
        </div>
      </PageBody>
    </>
  )
}

export default SummaryPage
