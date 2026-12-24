import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import IngestionPage from '@/features/rag-ops/pages/IngestionPage.tsx'
import { configurations, makeJob } from '@/features/rag-ops/test/fixtures.ts'
import { fakeServer, renderPage } from '@/features/rag-ops/test/server.tsx'

const base = {
  'GET /configurations': () => [200, configurations],
  'GET /source': () => [200, { supported_count: 11, unsupported: ['foto.png'] }],
  'GET /ingestion-jobs': () => [200, { items: [], next_cursor: null }],
} satisfies Parameters<typeof fakeServer>[0]

it('ingests production by default, without deleting anything', async () => {
  const requests = fakeServer({ ...base, 'POST /ingestion-jobs': () => [202, makeJob()] })
  const router = renderPage(<IngestionPage />)

  await screen.findByRole('checkbox', { name: /recursive-256-20/, checked: true })
  await userEvent.click(screen.getByRole('button', { name: 'Iniciar ingesta' }))

  await waitFor(() => expect(router.state.location.pathname).toBe('/ops/ingestion/7'))
  const sent = requests.find((request) => request.method === 'post')
  expect(JSON.parse(sent?.data as string)).toEqual({
    configuration_ids: ['recursive-256-20'],
    delete_missing: false,
  })
})

it('explains that another ingestion is running', async () => {
  fakeServer({ ...base, 'POST /ingestion-jobs': () => [409, { detail: 'busy' }] })
  renderPage(<IngestionPage />)
  await screen.findByRole('checkbox', { name: /recursive-256-20/, checked: true })
  await userEvent.click(screen.getByRole('button', { name: 'Iniciar ingesta' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Ya hay una ingesta en curso')
})

it('does not ingest an empty directory', async () => {
  fakeServer({ ...base, 'GET /source': () => [200, { supported_count: 0, unsupported: [] }] })
  renderPage(<IngestionPage />)
  await screen.findByRole('checkbox', { name: /recursive-256-20/, checked: true })
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Iniciar ingesta' })).toBeDisabled(),
  )
})
