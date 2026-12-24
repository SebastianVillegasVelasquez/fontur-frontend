import type { Schemas } from '@/features/rag-ops/api/client.ts'
import { Badge } from '@/features/rag-ops/components/ui.tsx'
import { formatDelta, formatScore } from '@/features/rag-ops/lib/format.ts'
import { METRIC } from '@/features/rag-ops/lib/labels.ts'

function Delta({ value, previous }: { value: number; previous: number }) {
  const delta = Math.round((value - previous) * 100) / 100
  const [arrow, tone, label] =
    delta > 0
      ? ['▲', 'text-success', 'subió']
      : delta < 0
        ? ['▼', 'text-danger', 'bajó']
        : ['=', 'text-ink-muted', 'sin cambio']
  return (
    <span className={`text-xs ${tone}`}>
      <span aria-hidden="true">{arrow} </span>
      <span className="sr-only">{label} </span>
      {formatDelta(delta)}
    </span>
  )
}

export function MetricTiles({ metrics }: { metrics: Schemas['MetricResult'][] }) {
  return (
    <dl className="grid grid-cols-2 lg:grid-cols-4">
      {metrics.map(({ key, value, previous_value, threshold, passed }) => (
        <div key={key} className="flex flex-col items-start gap-1 p-4">
          <dt className="text-xs font-semibold text-ink-muted">{METRIC[key]}</dt>
          <dd className="flex items-baseline gap-2">
            <span className="text-[22px] font-semibold text-ink">
              {value === null ? 'Sin datos' : formatScore(value)}
            </span>
            {value !== null && previous_value !== null && (
              <Delta value={value} previous={previous_value} />
            )}
          </dd>
          <dd className="text-xs text-ink-muted">
            {passed === false ? (
              <Badge tone="warning">Bajo el umbral {formatScore(threshold)}</Badge>
            ) : (
              `umbral ≥ ${formatScore(threshold)}`
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
