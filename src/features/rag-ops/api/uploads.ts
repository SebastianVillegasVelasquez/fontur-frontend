import { keepPreviousData, useInfiniteQuery, useMutation } from '@tanstack/react-query'
import { errorDetail, errorStatus, opsClient, type Schemas } from '@/features/rag-ops/api/client.ts'
import { useJobAction } from '@/features/rag-ops/api/queries.ts'

export type Draft = Schemas['UploadDraft']

const CHUNK_PAGE = 50
/** The first probe embeds the whole document, which is slow without a GPU. */
const SLOW_MS = 300_000

export const useCreateUpload = () =>
  useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData()
      form.append('file', file)
      return (await opsClient.post<Draft>('/uploads', form, { timeout: SLOW_MS })).data
    },
  })

export function uploadErrorText(error: unknown): string {
  if (errorStatus(error) === 413) return 'El archivo pesa más de 20 MB.'
  const code = errorDetail(error)?.split(':')[0]
  switch (code) {
    case 'unsupported_format':
      return 'Solo se aceptan archivos .pdf, .docx y .md.'
    case 'without_text':
      return 'El archivo no tiene texto. Si es un PDF escaneado, necesita OCR.'
    case 'unreadable':
      return 'El archivo está dañado o no se puede leer.'
    case 'invalid_filename':
      return 'El nombre del archivo no es válido. Cámbialo e inténtalo de nuevo.'
    default:
      return 'No se pudo subir el archivo.'
  }
}

export const useChunkPreview = (uploadId: string, configurationId: string) =>
  useInfiniteQuery({
    queryKey: ['uploads', uploadId, 'chunks', configurationId],
    queryFn: async ({ pageParam }) =>
      (
        await opsClient.get<Schemas['ChunkPreview']>(`/uploads/${uploadId}/chunks`, {
          params: { configuration_id: configurationId, offset: pageParam, limit: CHUNK_PAGE },
        })
      ).data,
    initialPageParam: 0,
    getNextPageParam: (page, _pages, offset) =>
      offset + CHUNK_PAGE < page.stats.chunk_count ? offset + CHUNK_PAGE : null,
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  })

export const useProbe = (uploadId: string) =>
  useMutation({
    mutationFn: async (body: Pick<Schemas['ProbeRequest'], 'configuration_id' | 'query'>) =>
      (
        await opsClient.post<Schemas['ProbeResult'][]>(`/uploads/${uploadId}/probe`, body, {
          timeout: SLOW_MS,
        })
      ).data,
  })

export const useCommitUpload = (uploadId: string) =>
  useJobAction<Schemas['CommitRequest']>(`/uploads/${uploadId}/commit`)

/** Best effort: a draft that is not discarded expires by itself. */
export const discardUpload = (uploadId: string) =>
  opsClient.delete(`/uploads/${uploadId}`).catch(() => undefined)
