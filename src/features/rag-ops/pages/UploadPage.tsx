import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button.tsx'
import { errorStatus } from '@/features/rag-ops/api/client.ts'
import { useConfigurations } from '@/features/rag-ops/api/queries.ts'
import {
  discardUpload,
  uploadErrorText,
  useChunkPreview,
  useCommitUpload,
  useCreateUpload,
  useProbe,
  type Draft,
} from '@/features/rag-ops/api/uploads.ts'
import { ConfigurationPicker } from '@/features/rag-ops/components/ConfigurationPicker.tsx'
import {
  Badge,
  Card,
  FormError,
  Loading,
  LoadError,
  PageBody,
  PageHeader,
  PageTitle,
  Select,
} from '@/features/rag-ops/components/ui.tsx'
import {
  formatBytes,
  formatInt,
  formatPercent,
  formatScore,
} from '@/features/rag-ops/lib/format.ts'

function FilePicker({ onReady }: { onReady: (draft: Draft) => void }) {
  const upload = useCreateUpload()
  const [isOver, setIsOver] = useState(false)
  const send = (file: File | undefined) => {
    if (file && !upload.isPending) upload.mutate(file, { onSuccess: onReady })
  }

  return (
    <Card title="Documento">
      <div className="flex flex-col gap-3 p-4">
        <label
          onDragOver={(event) => {
            event.preventDefault()
            setIsOver(true)
          }}
          onDragLeave={() => setIsOver(false)}
          onDrop={(event) => {
            event.preventDefault()
            setIsOver(false)
            send(event.dataTransfer.files[0])
          }}
          className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-10 text-center text-sm focus-within:ring-3 focus-within:ring-ring/50 ${
            isOver ? 'border-brand bg-accent-subtle' : 'border-line-strong hover:bg-surface-hover'
          }`}
        >
          <span className="font-medium text-ink">
            {upload.isPending ? 'Leyendo el documento…' : 'Elige un archivo o arrástralo aquí'}
          </span>
          <span className="text-xs text-ink-muted">PDF, DOCX o Markdown, hasta 20 MB</span>
          <input
            type="file"
            accept=".pdf,.docx,.md"
            className="sr-only"
            disabled={upload.isPending}
            onChange={(event) => {
              send(event.target.files?.[0])
              // Lets the same file be chosen again after correcting it.
              event.target.value = ''
            }}
          />
        </label>
        {upload.error && <FormError>{uploadErrorText(upload.error)}</FormError>}
        <p className="text-xs text-ink-muted">
          Nada se indexa hasta que lo confirmes: primero verás cómo queda dividido.
        </p>
      </div>
    </Card>
  )
}

function DraftSummary({ draft }: { draft: Draft }) {
  return (
    <Card title={draft.filename}>
      <div className="flex flex-col gap-2 p-4 text-sm text-ink-body">
        <p>
          {[
            formatBytes(draft.size_bytes),
            draft.page_count !== null && `${formatInt(draft.page_count)} páginas`,
            `${formatInt(draft.character_count)} caracteres de texto`,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {draft.similar_documents.map(({ document_id, similarity }) => (
          <p key={document_id} className="rounded-lg bg-warning-subtle px-3 py-2 text-warning">
            El {formatPercent(similarity)} de su contenido ya está en el índice, en {document_id}.
          </p>
        ))}
      </div>
    </Card>
  )
}

function Chunks({ draft, configurationId }: { draft: Draft; configurationId: string }) {
  const { data, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useChunkPreview(
    draft.id,
    configurationId,
  )
  if (error) return <LoadError error={error} onRetry={() => void refetch()} />
  const stats = data?.pages[0]?.stats
  if (!stats) return <Loading />

  return (
    <>
      <p className="border-b border-line px-4 py-3 text-sm text-ink-body">
        <strong>{formatInt(stats.chunk_count)}</strong> chunks · {formatInt(stats.average_tokens)}{' '}
        tokens en promedio (entre {formatInt(stats.min_tokens)} y {formatInt(stats.max_tokens)})
        {stats.truncated_count > 0 && (
          <span className="mt-1 block text-warning">
            {formatInt(stats.truncated_count)} son más largos de lo que lee el modelo de embeddings:
            su final no se podrá encontrar.
          </span>
        )}
      </p>
      <ol className="flex max-h-[32rem] flex-col gap-3 overflow-y-auto p-4">
        {data.pages
          .flatMap((page) => page.items)
          .map((chunk) => (
            <li key={chunk.index} className="rounded-lg border border-line p-3">
              <p className="mb-1.5 flex items-center gap-2 text-xs text-ink-muted">
                <span className="font-mono">#{chunk.index + 1}</span>
                {formatInt(chunk.token_count)} tokens
                {chunk.is_truncated && <Badge tone="warning">Truncado</Badge>}
              </p>
              <p className="text-sm break-words whitespace-pre-wrap text-ink">
                {chunk.overlap_chars > 0 && (
                  <mark
                    title="Repetido del chunk anterior"
                    className="bg-accent-subtle text-ink-muted"
                  >
                    {chunk.text.slice(0, chunk.overlap_chars)}
                  </mark>
                )}
                {chunk.text.slice(chunk.overlap_chars)}
              </p>
            </li>
          ))}
        {hasNextPage && (
          <Button
            variant="ghost"
            onClick={() => void fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            Ver más chunks
          </Button>
        )}
      </ol>
    </>
  )
}

function Probe({ draft, configurationId }: { draft: Draft; configurationId: string }) {
  const [query, setQuery] = useState('')
  const probe = useProbe(draft.id)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    probe.mutate({ configuration_id: configurationId, query })
  }
  return (
    <Card title="Probar la recuperación">
      <form onSubmit={submit} className="flex flex-col gap-3 p-4">
        <label className="flex flex-col gap-1.5 text-sm text-ink-body">
          Escribe una pregunta que este documento debería responder
          <input
            value={query}
            maxLength={1000}
            onChange={(event) => setQuery(event.target.value)}
            className="h-9 rounded-lg border border-line-strong px-3 text-ink"
          />
        </label>
        <Button
          type="submit"
          variant="outline"
          className="self-start"
          disabled={probe.isPending || !query.trim()}
        >
          {probe.isPending ? 'Buscando…' : 'Buscar en el documento'}
        </Button>
        {probe.isPending && (
          <p role="status" className="text-xs text-ink-muted">
            La primera búsqueda puede tardar unos minutos en documentos largos.
          </p>
        )}
        {probe.error && <FormError>No se pudo buscar en el documento.</FormError>}
        {probe.data && (
          <ol className="flex flex-col gap-2">
            {probe.data.map((result) => (
              <li key={result.index} className="rounded-lg border border-line p-3 text-sm text-ink">
                <p className="mb-1 text-xs text-ink-muted">
                  <span className="font-mono">#{result.index + 1}</span> · similitud{' '}
                  {formatScore(result.score)}
                </p>
                <p className="break-words whitespace-pre-wrap">{result.text}</p>
              </li>
            ))}
          </ol>
        )}
      </form>
    </Card>
  )
}

function Commit({ draft, productionId }: { draft: Draft; productionId: string }) {
  const [selected, setSelected] = useState([productionId])
  const [replace, setReplace] = useState(false)
  const commit = useCommitUpload(draft.id)
  const navigate = useNavigate()
  // Another operator may have added the file after this draft was read.
  const exists = draft.replaces_existing || errorStatus(commit.error) === 409

  const submit = (event: FormEvent) => {
    event.preventDefault()
    commit.mutate(
      { configuration_ids: selected, replace },
      { onSuccess: (job) => void navigate(`/ops/ingestion/${job.id}`) },
    )
  }

  return (
    <Card title="Indexar">
      <form onSubmit={submit} className="flex flex-col gap-4 p-4">
        <ConfigurationPicker
          legend="Configuraciones donde se indexará"
          selected={selected}
          onChange={setSelected}
        />
        {exists && (
          <label className="flex items-start gap-2.5 rounded-lg bg-warning-subtle p-3 text-sm text-warning">
            <input
              type="checkbox"
              className="mt-1"
              checked={replace}
              onChange={(event) => setReplace(event.target.checked)}
            />
            Ya existe un documento con este nombre. Reemplazarlo por este.
          </label>
        )}
        {commit.error && errorStatus(commit.error) !== 409 && (
          <FormError>
            {errorStatus(commit.error) === 404
              ? 'El borrador venció. Vuelve a subir el archivo.'
              : 'No se pudo guardar el documento.'}
          </FormError>
        )}
        <Button
          type="submit"
          size="lg"
          className="self-start"
          disabled={commit.isPending || selected.length === 0 || (exists && !replace)}
        >
          Guardar e indexar
        </Button>
      </form>
    </Card>
  )
}

function Review({ draft, onDiscard }: { draft: Draft; onDiscard: () => void }) {
  const { data: configurations, error, refetch } = useConfigurations()
  const [chosen, setChosen] = useState<string | null>(null)
  const production = configurations?.find((item) => item.is_production)
  if (!production) {
    return (
      <Card title={draft.filename}>
        {error ? <LoadError error={error} onRetry={() => void refetch()} /> : <Loading />}
      </Card>
    )
  }
  const configurationId = chosen ?? production.id

  return (
    <>
      <DraftSummary draft={draft} />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Card
          title="Chunks"
          action={
            <Select
              aria-label="Configuración de la vista previa"
              value={configurationId}
              onChange={(event) => setChosen(event.target.value)}
            >
              {configurations?.map(({ id }) => (
                <option key={id}>{id}</option>
              ))}
            </Select>
          }
        >
          <Chunks draft={draft} configurationId={configurationId} />
        </Card>
        <div className="flex min-w-0 flex-col gap-4">
          <Probe key={configurationId} draft={draft} configurationId={configurationId} />
          <Commit draft={draft} productionId={production.id} />
          <Button variant="ghost" className="self-start" onClick={onDiscard}>
            Descartar y elegir otro archivo
          </Button>
        </div>
      </div>
    </>
  )
}

const UploadPage = () => {
  const [draft, setDraft] = useState<Draft | null>(null)
  const discard = () => {
    if (draft) void discardUpload(draft.id)
    setDraft(null)
  }
  return (
    <>
      <PageHeader>
        <PageTitle>Carga individual</PageTitle>
      </PageHeader>
      <PageBody>
        {draft ? (
          <Review key={draft.id} draft={draft} onDiscard={discard} />
        ) : (
          <FilePicker onReady={setDraft} />
        )}
      </PageBody>
    </>
  )
}

export default UploadPage
