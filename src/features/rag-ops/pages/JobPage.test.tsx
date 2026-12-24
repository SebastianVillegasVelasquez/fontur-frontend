import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import JobPage from '@/features/rag-ops/pages/JobPage.tsx'
import { makeJob } from '@/features/rag-ops/test/fixtures.ts'
import { fakeServer, renderPage } from '@/features/rag-ops/test/server.tsx'

const show = () => renderPage(<JobPage />, '/ops/ingestion/:jobId', '/ops/ingestion/7')

it('shows why a document failed and lets the operator retry', async () => {
  let job = makeJob({ status: 'completed_with_errors' })
  fakeServer({
    'GET /ingestion-jobs/7': () => [200, job],
    'GET /ingestion-jobs/7/documents': () => [
      200,
      {
        total: 1,
        items: [
          {
            document_id: 'escaneado.pdf',
            configuration_id: 'recursive-256-20',
            status: 'failed',
            change_type: null,
            chunk_count: null,
            attempts: 1,
            error_code: 'without_text',
            error_message: 'no text',
          },
        ],
      },
    ],
    'POST /ingestion-jobs/7/retry': () => {
      job = makeJob({ status: 'queued' })
      return [202, job]
    },
  })
  show()

  expect(await screen.findByText(/necesita OCR/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Reintentar lo que falló' }))
  expect(await screen.findByText('En cola')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Cancelar' })).toBeEnabled()
})

it('says so when the job does not exist', async () => {
  fakeServer({})
  show()
  expect(await screen.findByText('Este trabajo no existe.')).toBeInTheDocument()
})
