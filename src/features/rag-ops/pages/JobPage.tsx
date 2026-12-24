import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { errorStatus } from '@/features/rag-ops/api/client.ts'
import {
  isActive,
  PAGE_SIZE,
  useJob,
  useJobAction,
  useJobDocuments,
  type DocumentStatus,
  type Job,
} from '@/features/rag-ops/api/queries.ts'
import { JobStatusBadge } from '@/features/rag-ops/components/JobsTable.tsx'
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
  Progress,
  Select,
  TableHead,
} from '@/features/rag-ops/components/ui.tsx'
import {
  DASH,
  elapsedMs,
  formatDateTime,
  formatDuration,
  formatInt,
  formatPercent,
  jobProgress,
} from '@/features/rag-ops/lib/format.ts'
import {
  CHANGE,
  DOCUMENT_STATUS,
  errorText,
  jobCode,
  jobSource,
} from '@/features/rag-ops/lib/labels.ts'

function JobActions({ job }: { job: Job }) {
  const cancel = useJobAction(`/ingestion-jobs/${job.id}/cancel`)
  const retry = useJobAction(`/ingestion-jobs/${job.id}/retry`)
  return (
    <>
      {(cancel.error ?? retry.error) && <FormError>No se pudo completar la acción.</FormError>}
      {isActive(job) && (
        <Button
          variant="outline"
          onClick={() => cancel.mutate()}
          disabled={cancel.isPending || job.cancel_requested}
        >
          {job.cancel_requested ? 'Cancelando…' : 'Cancelar'}
        </Button>
      )}
      {(job.status === 'failed' || job.status === 'completed_with_errors') && (
        <Button onClick={() => retry.mutate()} disabled={retry.isPending}>
          Reintentar lo que falló
        </Button>
      )}
    </>
  )
}

function Counts({ job }: { job: Job }) {
  const { counts } = job
  const items = [
    ['Nuevos', counts.new],
    ['Modificados', counts.modified],
    ['Sin cambios', counts.unchanged],
    [job.delete_missing ? 'Eliminados' : 'Fuera de la carpeta', counts.deleted],
    ['Omitidos', counts.skipped],
    ['Con error', counts.failed],
  ] as const
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs text-ink-muted">{label}</dt>
          <dd className="text-xl font-semibold text-ink">{formatInt(value)}</dd>
        </div>
      ))}
    </dl>
  )
}

function JobProgress({ job }: { job: Job }) {
  const progress = jobProgress(job)
  return (
    <Card title="Progreso" action={<JobStatusBadge job={job} />}>
      <div className="flex flex-col gap-4 p-4">
        {progress !== null ? (
          <div className="flex flex-col gap-1.5">
            <Progress value={progress} label="Documentos procesados" />
            <p className="text-xs text-ink-muted">
              {formatInt(job.counts.total - job.counts.pending)} de {formatInt(job.counts.total)} (
              {formatPercent(progress)})
              {job.configuration_ids.length > 1 && ', contando cada documento por configuración'}
            </p>
          </div>
        ) : (
          isActive(job) && (
            <p className="text-sm text-ink-muted">
              {job.status === 'queued' ? 'Esperando su turno.' : 'Preparando el trabajo…'}
            </p>
          )
        )}
        {job.error_code && (
          <div role="alert" className="rounded-lg bg-danger-subtle p-3 text-sm text-danger">
            <p>{errorText(job.error_code)}</p>
            {job.error_code === 'internal' && job.error_message && (
              <p className="mt-1 font-mono text-xs break-words">{job.error_message}</p>
            )}
          </div>
        )}
        {job.kind !== 'reconciliation' && <Counts job={job} />}
        <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {[
            ['Configuraciones', job.configuration_ids.join(', ')],
            ['Creado', formatDateTime(job.created_at)],
            ['Duración', formatDuration(elapsedMs(job))],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-ink-muted">{label}</dt>
              <dd className="text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Card>
  )
}

function JobDocuments({ job }: { job: Job }) {
  const [status, setStatus] = useState<DocumentStatus | ''>('')
  const [offset, setOffset] = useState(0)
  const { data, error, refetch } = useJobDocuments(job.id, {
    status,
    offset,
    isLive: isActive(job),
  })
  const end = Math.min(offset + PAGE_SIZE, data?.total ?? 0)

  return (
    <Card
      title="Documentos"
      action={
        <Select
          aria-label="Filtrar por estado"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as DocumentStatus | '')
            setOffset(0)
          }}
        >
          <option value="">Todos los estados</option>
          {Object.entries(DOCUMENT_STATUS).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      }
    >
      {error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <Loading />
      ) : data.items.length === 0 ? (
        <Note>{status ? 'Ningún documento en este estado.' : 'Todavía no hay documentos.'}</Note>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-ink">
            <TableHead columns={['Documento', 'Configuración', 'Cambio', 'Chunks', 'Estado']} />
            <tbody>
              {data.items.map((item) => (
                <tr
                  key={`${item.document_id} ${item.configuration_id}`}
                  className="border-b border-line-subtle last:border-0"
                >
                  <Cell className="max-w-md break-words">
                    {item.document_id}
                    {item.error_code && (
                      <span className="block text-xs text-danger">
                        {errorText(item.error_code)}
                        {item.error_code === 'internal' && ` ${item.error_message ?? ''}`}
                      </span>
                    )}
                  </Cell>
                  <Cell className="font-mono text-[13px] whitespace-nowrap">
                    {item.configuration_id}
                  </Cell>
                  <Cell>{item.change_type ? CHANGE[item.change_type] : DASH}</Cell>
                  <Cell className="tabular-nums">{formatInt(item.chunk_count)}</Cell>
                  <Cell>
                    <Badge tone={DOCUMENT_STATUS[item.status].tone}>
                      {DOCUMENT_STATUS[item.status].label}
                    </Badge>
                  </Cell>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && data.total > PAGE_SIZE && (
        <div className="flex items-center justify-end gap-3 border-t border-line p-3 text-xs text-ink-muted">
          {formatInt(offset + 1)}–{formatInt(end)} de {formatInt(data.total)}
          <Button
            variant="outline"
            size="sm"
            disabled={offset === 0}
            onClick={() => setOffset(offset - PAGE_SIZE)}
          >
            Anteriores
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={end >= data.total}
            onClick={() => setOffset(offset + PAGE_SIZE)}
          >
            Siguientes
          </Button>
        </div>
      )}
    </Card>
  )
}

const JobPage = () => {
  const id = Number(useParams().jobId)
  const { data: job, error, refetch } = useJob(id)
  return (
    <>
      <PageHeader actions={job && <JobActions job={job} />}>
        <Link to="/ops/ingestion" className="text-sm text-ink-muted underline underline-offset-2">
          Ingesta masiva
        </Link>
        <PageTitle>{job ? `${jobCode(job.id)} · ${jobSource(job)}` : 'Trabajo'}</PageTitle>
      </PageHeader>
      <PageBody>
        {job ? (
          <>
            <JobProgress job={job} />
            {job.kind !== 'reconciliation' && <JobDocuments key={job.id} job={job} />}
          </>
        ) : (
          <Card title="Trabajo">
            {error ? (
              errorStatus(error) === 404 || errorStatus(error) === 422 ? (
                <Note>Este trabajo no existe.</Note>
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

export default JobPage
