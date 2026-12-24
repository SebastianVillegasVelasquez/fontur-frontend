import { Button } from '@/components/ui/button.tsx'
import { errorStatus, type Schemas } from '@/features/rag-ops/api/client.ts'
import { useIndexHealth, useStartReconciliation } from '@/features/rag-ops/api/queries.ts'
import {
  Badge,
  Card,
  FormError,
  Loading,
  LoadError,
  Note,
} from '@/features/rag-ops/components/ui.tsx'
import { formatInt, formatRelative } from '@/features/rag-ops/lib/format.ts'
import { HEALTH } from '@/features/rag-ops/lib/labels.ts'

const CHECKS: Record<Schemas['IndexHealthCheck']['key'], [title: string, hint: string]> = {
  orphan_chunks: ['Chunks huérfanos', 'su documento ya no está en la carpeta'],
  duplicate_chunks: ['Chunks repetidos', 'texto idéntico a otro chunk'],
  stale_documents: ['Documentos desactualizados', 'cambiaron después de indexarse'],
  unindexed_documents: ['Documentos sin indexar', 'están en la carpeta, no en el índice'],
  embedding_model_mismatch: ['Otro modelo de embeddings', 'vectores que no son comparables'],
}

export function IndexHealthCard({ isReconciling }: { isReconciling: boolean }) {
  const { data, error, refetch } = useIndexHealth()
  const reconcile = useStartReconciliation()

  return (
    <Card
      title="Salud del índice"
      action={
        data?.last_reconciled_at && (
          <span className="text-xs text-ink-muted">
            Revisado {formatRelative(data.last_reconciled_at)}
          </span>
        )
      }
    >
      {error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <Loading />
      ) : data.checks.length === 0 ? (
        <Note>
          Todavía no se ha revisado. La reconciliación compara el índice con los documentos de la
          carpeta y no modifica nada.
        </Note>
      ) : (
        <ul className="flex flex-col px-4">
          {data.checks.map(({ key, count, status }) => (
            <li
              key={key}
              className="flex items-center justify-between gap-3 border-b border-line-subtle py-2.5 last:border-0"
            >
              <div>
                <p className="text-sm font-medium text-ink">{CHECKS[key][0]}</p>
                <p className="text-xs text-ink-muted">{CHECKS[key][1]}</p>
              </div>
              <Badge tone={HEALTH[status].tone}>
                {formatInt(count)}
                <span className="sr-only">, {HEALTH[status].label}</span>
              </Badge>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto flex flex-col gap-2 border-t border-line p-4">
        <Button
          variant="outline"
          onClick={() => reconcile.mutate()}
          disabled={reconcile.isPending || isReconciling}
        >
          {isReconciling ? 'Revisando el índice…' : 'Ejecutar reconciliación'}
        </Button>
        {reconcile.error && (
          <FormError>
            {errorStatus(reconcile.error) === 409
              ? 'Ya hay una reconciliación en curso.'
              : 'No se pudo iniciar la reconciliación.'}
          </FormError>
        )}
      </div>
    </Card>
  )
}
