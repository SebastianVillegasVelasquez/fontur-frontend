import { useQueryClient } from '@tanstack/react-query'
import { setOperatorKey } from '@/features/rag-ops/api/operator-key.ts'
import { useConfigurations, useIndexHealth, useJobs } from '@/features/rag-ops/api/queries.ts'
import { Badge } from '@/features/rag-ops/components/ui.tsx'
import { DASH } from '@/features/rag-ops/lib/format.ts'
import { HEALTH } from '@/features/rag-ops/lib/labels.ts'

/** Foot of the side bar: which index answers the students, and the exit. */
export function ProductionIndex() {
  // Watches the jobs from every page, so the console is refreshed when one ends.
  useJobs(5)
  const production = useConfigurations().data?.find((item) => item.is_production)
  const health = useIndexHealth().data
  const queryClient = useQueryClient()

  const leave = () => {
    setOperatorKey(null)
    queryClient.removeQueries({ queryKey: ['ops'] })
  }

  return (
    <div className="hidden flex-col gap-2 p-3 md:flex">
      <div className="flex flex-col items-start gap-1.5 rounded-lg border border-line p-3">
        <span className="text-xs text-ink-muted">Índice en producción</span>
        <span className="font-mono text-[13px] text-ink">{production?.id ?? DASH}</span>
        {health &&
          (health.status ? (
            <Badge tone={HEALTH[health.status].tone}>{HEALTH[health.status].label}</Badge>
          ) : (
            <Badge tone="neutral">Sin revisar</Badge>
          ))}
      </div>
      <button
        type="button"
        onClick={leave}
        className="rounded-lg px-2.5 py-1.5 text-left text-sm text-ink-muted hover:bg-surface-hover"
      >
        Salir
      </button>
    </div>
  )
}
