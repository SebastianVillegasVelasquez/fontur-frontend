import { screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { Schemas } from '@/features/rag-ops/api/client.ts'
import SummaryPage from '@/features/rag-ops/pages/SummaryPage.tsx'
import { fakeServer, renderPage } from '@/features/rag-ops/test/server.tsx'

const summary: Schemas['OpsSummary'] = {
  window: '7d',
  generated_at: '2026-12-23T12:00:00Z',
  production: {
    id: 'recursive-256-20',
    strategy: 'recursive',
    chunk_size: 256,
    chunk_overlap: 20,
    is_production: true,
    chunk_count: 10_400,
  },
  index_health: null,
  indexed_configuration_count: 1,
  source_documents: { total: 11, added_in_window: 0 },
  queries: { total: 0, failed: 0, cancelled: 0 },
  latency_p95_ms: null,
  zero_result_rate: null,
  feedback: { positive_rate: null, vote_count: 0 },
  daily: [],
}

const empty = {
  'GET /ingestion-jobs': () => [200, { items: [], next_cursor: null }],
  'GET /index-health': () => [200, { status: null, last_reconciled_at: null, checks: [] }],
  'GET /evaluations': () => [200, []],
} satisfies Parameters<typeof fakeServer>[0]

it('says there is no data instead of showing a zero', async () => {
  fakeServer({ ...empty, 'GET /summary': () => [200, summary] })
  renderPage(<SummaryPage />)

  const latency = (await screen.findByText('Latencia p95')).parentElement!
  expect(within(latency).getByText('Sin datos')).toBeInTheDocument()
  expect(screen.getByText('10.400')).toBeInTheDocument()
  expect(await screen.findByText('Todavía no se ha evaluado.')).toBeInTheDocument()
})

it('keeps the other sections when one fails', async () => {
  fakeServer({ ...empty, 'GET /summary': () => [500, { detail: 'boom' }] })
  renderPage(<SummaryPage />)

  expect(await screen.findByText('No se pudo cargar esta sección.')).toBeInTheDocument()
  expect(await screen.findByText('Todavía no hay trabajos.')).toBeInTheDocument()
})
