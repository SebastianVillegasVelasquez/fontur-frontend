import { Link } from 'react-router'
import type { Job } from '@/features/rag-ops/api/queries.ts'
import { Badge, Cell, TableHead } from '@/features/rag-ops/components/ui.tsx'
import {
  DASH,
  elapsedMs,
  formatDateTime,
  formatDuration,
  formatInt,
  formatPercent,
  formatRelative,
  jobProgress,
} from '@/features/rag-ops/lib/format.ts'
import { JOB_STATUS, jobCode, jobSource } from '@/features/rag-ops/lib/labels.ts'

export function JobStatusBadge({ job }: { job: Job }) {
  const { tone, label } = JOB_STATUS[job.status]
  const progress = jobProgress(job)
  let text = label
  if (job.status === 'running' && job.cancel_requested) text = 'Cancelando…'
  else if (job.status === 'running' && progress !== null) text += ` · ${formatPercent(progress)}`
  else if (job.status === 'completed_with_errors') text += ` · ${formatInt(job.counts.failed)}`
  return <Badge tone={tone}>{text}</Badge>
}

export function JobsTable({ jobs }: { jobs: Job[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-ink">
        <TableHead
          columns={[
            'Trabajo',
            'Origen',
            'Configuración',
            'Documentos',
            'Estado',
            'Duración',
            'Creado',
          ]}
        />
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} className="border-b border-line-subtle last:border-0">
              <Cell className="font-mono text-[13px] whitespace-nowrap">
                <Link to={`/ops/ingestion/${job.id}`} className="underline underline-offset-2">
                  {jobCode(job.id)}
                </Link>
              </Cell>
              <Cell>{jobSource(job)}</Cell>
              <Cell className="font-mono text-[13px] whitespace-nowrap">
                {job.configuration_ids.length === 1
                  ? job.configuration_ids[0]
                  : `${job.configuration_ids.length} configuraciones`}
              </Cell>
              <Cell className="tabular-nums">
                {job.kind === 'reconciliation' ? DASH : formatInt(documentCount(job))}
              </Cell>
              <Cell>
                <JobStatusBadge job={job} />
              </Cell>
              <Cell className="whitespace-nowrap text-ink-muted">
                {formatDuration(elapsedMs(job))}
              </Cell>
              <Cell className="whitespace-nowrap text-ink-muted">
                <time dateTime={job.created_at} title={formatDateTime(job.created_at)}>
                  {formatRelative(job.created_at)}
                </time>
              </Cell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** The job counts a document once per configuration. */
const documentCount = (job: Job) => Math.round(job.counts.total / job.configuration_ids.length)
