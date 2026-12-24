import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { errorStatus, type Schemas } from '@/features/rag-ops/api/client.ts'
import {
  useConfigurations,
  useJobAction,
  useJobs,
  useSource,
} from '@/features/rag-ops/api/queries.ts'
import { ConfigurationPicker } from '@/features/rag-ops/components/ConfigurationPicker.tsx'
import { JobsTable } from '@/features/rag-ops/components/JobsTable.tsx'
import {
  Card,
  FormError,
  Loading,
  LoadError,
  Note,
  PageBody,
  PageHeader,
  PageTitle,
} from '@/features/rag-ops/components/ui.tsx'
import { formatInt } from '@/features/rag-ops/lib/format.ts'

function Source() {
  const { data, error, refetch } = useSource()
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />
  if (!data) return <Loading />
  return (
    <div className="text-sm text-ink-body">
      <p>
        La carpeta de datos del servidor tiene <strong>{formatInt(data.supported_count)}</strong>{' '}
        documentos que se pueden leer.
      </p>
      {data.unsupported.length > 0 && (
        <details className="mt-1 text-ink-muted">
          <summary className="cursor-pointer">
            {formatInt(data.unsupported.length)} archivos con formato no soportado se omitirán
          </summary>
          <ul className="mt-1 max-h-40 list-disc overflow-y-auto pl-5 text-xs">
            {data.unsupported.map((path) => (
              <li key={path}>{path}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}

function NewIngestion() {
  const production = useConfigurations().data?.find((item) => item.is_production)
  const isEmpty = useSource().data?.supported_count === 0
  // Until the operator chooses, production is the one selected.
  const [chosen, setChosen] = useState<string[] | null>(null)
  const [deleteMissing, setDeleteMissing] = useState(false)
  const create = useJobAction<Schemas['CreateIngestionRequest']>('/ingestion-jobs')
  const navigate = useNavigate()
  const selected = chosen ?? (production ? [production.id] : [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    create.mutate(
      { configuration_ids: selected, delete_missing: deleteMissing },
      { onSuccess: (job) => void navigate(`/ops/ingestion/${job.id}`) },
    )
  }

  return (
    <Card title="Nueva ingesta">
      <form onSubmit={submit} className="flex flex-col gap-4 p-4">
        <Source />
        <ConfigurationPicker
          legend="Configuraciones que se actualizarán"
          selected={selected}
          onChange={setChosen}
        />
        <label className="flex items-start gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            className="mt-1 accent-brand"
            checked={deleteMissing}
            onChange={(event) => setDeleteMissing(event.target.checked)}
          />
          <span>
            Eliminar del índice los documentos que ya no están en la carpeta
            <span className="block text-xs text-ink-muted">
              Si no se marca, solo se informan y se conservan.
            </span>
          </span>
        </label>
        {create.error && (
          <FormError>
            {errorStatus(create.error) === 409
              ? 'Ya hay una ingesta en curso. Espera a que termine o cancélala.'
              : 'No se pudo iniciar la ingesta.'}
          </FormError>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="submit"
            size="lg"
            disabled={create.isPending || isEmpty || selected.length === 0}
          >
            Iniciar ingesta
          </Button>
          <span className="text-xs text-ink-muted">
            Solo se procesan los documentos nuevos o modificados.
          </span>
        </div>
      </form>
    </Card>
  )
}

const IngestionPage = () => {
  const { jobs, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useJobs(20)
  return (
    <>
      <PageHeader>
        <PageTitle>Ingesta masiva</PageTitle>
      </PageHeader>
      <PageBody>
        <NewIngestion />
        <Card title="Historial de trabajos">
          {error ? (
            <LoadError error={error} onRetry={() => void refetch()} />
          ) : !jobs ? (
            <Loading />
          ) : jobs.length === 0 ? (
            <Note>Todavía no hay trabajos.</Note>
          ) : (
            <JobsTable jobs={jobs} />
          )}
          {hasNextPage && (
            <Button
              variant="ghost"
              className="m-2 self-center"
              onClick={() => void fetchNextPage()}
              disabled={isFetchingNextPage}
            >
              Ver anteriores
            </Button>
          )}
        </Card>
      </PageBody>
    </>
  )
}

export default IngestionPage
