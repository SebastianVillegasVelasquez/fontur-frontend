import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import type { Draft } from '@/features/rag-ops/api/uploads.ts'
import UploadPage from '@/features/rag-ops/pages/UploadPage.tsx'
import { configurations, makeJob } from '@/features/rag-ops/test/fixtures.ts'
import { fakeServer, renderPage } from '@/features/rag-ops/test/server.tsx'

const draft: Draft = {
  id: 'd1',
  filename: 'guia.md',
  document_id: 'ingesta/cargas/guia.md',
  size_bytes: 2_048,
  character_count: 1_900,
  page_count: null,
  replaces_existing: true,
  similar_documents: [{ document_id: 'vieja.md', similarity: 0.8 }],
  expires_at: '2026-12-24T12:00:00Z',
}

const choose = () =>
  userEvent.upload(screen.getByLabelText(/Elige un archivo/), new File(['hola'], 'guia.md'))

it('shows the chunks and asks before replacing a document', async () => {
  const requests = fakeServer({
    'GET /configurations': () => [200, configurations],
    'POST /uploads': () => [201, draft],
    'GET /uploads/d1/chunks': () => [
      200,
      {
        stats: {
          chunk_count: 1,
          average_tokens: 5,
          min_tokens: 5,
          max_tokens: 5,
          truncated_count: 0,
        },
        items: [
          { index: 0, text: 'Bienvenidos', token_count: 5, overlap_chars: 0, is_truncated: false },
        ],
      },
    ],
    'POST /uploads/d1/commit': () => [202, makeJob({ kind: 'single' })],
  })
  const router = renderPage(<UploadPage />)
  await choose()

  expect(await screen.findByText('Bienvenidos')).toBeInTheDocument()
  expect(screen.getByText(/ya está en el índice, en vieja.md/)).toBeInTheDocument()
  const save = screen.getByRole('button', { name: 'Guardar e indexar' })
  expect(save).toBeDisabled()

  await userEvent.click(screen.getByRole('checkbox', { name: /Reemplazarlo/ }))
  await userEvent.click(save)
  await waitFor(() => expect(router.state.location.pathname).toBe('/ops/ingestion/7'))
  const sent = requests.find(({ url }) => url === '/uploads/d1/commit')
  expect(JSON.parse(sent?.data as string)).toEqual({
    configuration_ids: ['recursive-256-20'],
    replace: true,
  })
})

it('explains why a file cannot be used', async () => {
  fakeServer({ 'POST /uploads': () => [422, { detail: 'without_text: nothing to read' }] })
  renderPage(<UploadPage />)
  await choose()
  expect(await screen.findByRole('alert')).toHaveTextContent('necesita OCR')
})
