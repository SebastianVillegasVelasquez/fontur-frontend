import type { Schemas } from '@/features/rag-ops/api/client.ts'
import { useConfigurations } from '@/features/rag-ops/api/queries.ts'
import { Badge, Loading, LoadError } from '@/features/rag-ops/components/ui.tsx'
import { formatInt } from '@/features/rag-ops/lib/format.ts'

type Configuration = Schemas['ConfigurationSummary']

/** Chooses one or more ways of splitting the documents into chunks. */
export function ConfigurationPicker({
  legend,
  selected,
  onChange,
  onlyIndexed = false,
}: {
  legend: string
  selected: string[]
  onChange: (ids: string[]) => void
  /** Disables the ones that have no chunks to search in. */
  onlyIndexed?: boolean
}) {
  const { data, error, refetch } = useConfigurations()
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />
  if (!data) return <Loading />

  const toggle = ({ id }: Configuration) =>
    onChange(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id])

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-ink">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {data.map((item) => (
          <label
            key={item.id}
            className="flex items-center gap-2.5 rounded-lg border border-line px-3 py-2 text-sm has-checked:border-brand has-checked:bg-accent-subtle has-disabled:opacity-50"
          >
            <input
              type="checkbox"
              className="accent-brand"
              checked={selected.includes(item.id)}
              disabled={onlyIndexed && item.chunk_count === 0}
              onChange={() => toggle(item)}
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-mono text-[13px] text-ink">{item.id}</span>
              <span className="text-xs text-ink-muted">
                {item.chunk_count ? `${formatInt(item.chunk_count)} chunks` : 'sin indexar'}
              </span>
            </span>
            {item.is_production && <Badge tone="brand">Producción</Badge>}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
