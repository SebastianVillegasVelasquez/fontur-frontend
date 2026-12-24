import type { Evaluation } from '@/features/rag-ops/api/evaluations.ts'
import { Badge } from '@/features/rag-ops/components/ui.tsx'
import { formatInt } from '@/features/rag-ops/lib/format.ts'
import { GATE, JOB_STATUS } from '@/features/rag-ops/lib/labels.ts'

export function GateBadge({ gate }: { gate: Evaluation['gate'] }) {
  if (!gate) return <Badge tone="neutral">Sin decidir</Badge>
  return <Badge tone={GATE[gate].tone}>{GATE[gate].label}</Badge>
}

export function RunStatusBadge({ run }: { run: Evaluation }) {
  const { tone, label } = JOB_STATUS[run.status]
  if (run.status === 'running') {
    return (
      <Badge tone={tone}>
        {run.cancel_requested
          ? 'Cancelando…'
          : `${label} · ${formatInt(run.answered_count)}/${formatInt(run.question_count)}`}
      </Badge>
    )
  }
  if (run.status === 'completed_with_errors') return <Badge tone={tone}>Incompleto</Badge>
  return <Badge tone={tone}>{label}</Badge>
}
