import type { Schemas } from '@/features/rag-ops/api/client.ts'
import type { Job, JobStatus } from '@/features/rag-ops/api/queries.ts'

export type Tone = 'success' | 'warning' | 'danger' | 'brand' | 'neutral'
type Label = { tone: Tone; label: string }

export const JOB_STATUS: Record<JobStatus, Label> = {
  queued: { tone: 'neutral', label: 'En cola' },
  running: { tone: 'brand', label: 'En curso' },
  completed: { tone: 'success', label: 'Completado' },
  completed_with_errors: { tone: 'warning', label: 'Con errores' },
  failed: { tone: 'danger', label: 'Falló' },
  cancelled: { tone: 'neutral', label: 'Cancelado' },
}

export const DOCUMENT_STATUS: Record<Schemas['IngestionDocumentResponse']['status'], Label> = {
  pending: { tone: 'neutral', label: 'Pendiente' },
  indexed: { tone: 'success', label: 'Indexado' },
  unchanged: { tone: 'neutral', label: 'Sin cambios' },
  deleted: { tone: 'neutral', label: 'Eliminado' },
  skipped: { tone: 'warning', label: 'Omitido' },
  failed: { tone: 'danger', label: 'Falló' },
}

export const CHANGE: Record<
  NonNullable<Schemas['IngestionDocumentResponse']['change_type']>,
  string
> = {
  new: 'Nuevo',
  modified: 'Modificado',
  unchanged: 'Sin cambios',
  deleted: 'Ya no está en la carpeta',
}

export const HEALTH: Record<Schemas['IndexHealthCheck']['status'], Label> = {
  ok: { tone: 'success', label: 'Sano' },
  warning: { tone: 'warning', label: 'Con alertas' },
  critical: { tone: 'danger', label: 'Crítico' },
}

export const METRIC: Record<Schemas['MetricResult']['key'], string> = {
  faithfulness: 'Faithfulness',
  answer_relevancy: 'Answer relevancy',
  context_precision: 'Context precision',
  context_recall: 'Context recall',
}

export const GATE: Record<NonNullable<Schemas['EvaluationResponse']['gate']>, Label> = {
  pass: { tone: 'success', label: 'Apto' },
  review: { tone: 'warning', label: 'Revisar' },
  fail: { tone: 'danger', label: 'No apto' },
}

const ERRORS: Record<string, string> = {
  empty_source: 'La carpeta de datos del servidor está vacía o no existe. El índice no cambió.',
  interrupted: 'El servidor se reinició durante el trabajo.',
  llm_quota: 'Se agotó la cuota del modelo. Lo ya evaluado se conserva.',
  dataset_changed: 'Las preguntas cambiaron desde que se creó la evaluación.',
  internal: 'Error inesperado.',
  unreadable: 'El archivo está dañado o no se puede leer.',
  without_text: 'No tiene texto. Si es un PDF escaneado, necesita OCR.',
  unsupported_format: 'Formato no soportado.',
  missing_file: 'El archivo ya no está en la carpeta.',
}

export const errorText = (code: string | null) =>
  code === null ? null : (ERRORS[code] ?? 'Error inesperado.')

export const runCode = (id: number) => `run-${id}`
export const jobCode = (id: number) => `ING-${String(id).padStart(4, '0')}`

export function jobSource(job: Pick<Job, 'kind' | 'document_id'>): string {
  if (job.kind === 'reconciliation') return 'Reconciliación del índice'
  if (job.kind === 'single') return job.document_id?.split('/').at(-1) ?? 'Documento'
  return 'Carpeta de datos'
}
