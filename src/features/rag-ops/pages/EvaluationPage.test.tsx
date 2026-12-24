import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { latestByConfiguration } from '@/features/rag-ops/api/evaluations.ts'
import EvaluationPage from '@/features/rag-ops/pages/EvaluationPage.tsx'
import { configurations, makeRun } from '@/features/rag-ops/test/fixtures.ts'
import { fakeServer, renderPage } from '@/features/rag-ops/test/server.tsx'

it('compares only the last finished run of each configuration', () => {
  const lab = { configuration_id: 'sentence-512-50', is_production: false }
  const runs = [
    makeRun({ id: 4, status: 'running' }),
    makeRun({ id: 3, ...lab }),
    makeRun({ id: 2 }),
    makeRun({ id: 1 }),
  ]
  expect(latestByConfiguration(runs).map((run) => run.id)).toEqual([2, 3])
})

it('warns about the calls to the model before evaluating', async () => {
  const requests = fakeServer({
    'GET /configurations': () => [200, configurations],
    'GET /evaluations': () => [200, []],
    'GET /evaluations/dataset': () => [
      200,
      { version: 'abc', question_count: 30, llm_calls_per_question: 10 },
    ],
    'POST /evaluations': () => [202, [makeRun({ status: 'queued' })]],
  })
  renderPage(<EvaluationPage />)

  expect(await screen.findByRole('checkbox', { name: /sentence-512-50/ })).toBeDisabled()
  await userEvent.click(screen.getByRole('checkbox', { name: /recursive-256-20/ }))
  expect(screen.getByText(/unas 300 llamadas/)).toBeInTheDocument()

  const questions = screen.getByRole('spinbutton')
  await userEvent.clear(questions)
  expect(screen.getByRole('button', { name: 'Evaluar' })).toBeDisabled()
  await userEvent.type(questions, '3')
  expect(screen.getByText(/unas 30 llamadas/)).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Evaluar' }))
  await waitFor(() => expect(requests.some(({ method }) => method === 'post')).toBe(true))
  const sent = requests.find(({ method }) => method === 'post')
  expect(JSON.parse(sent?.data as string)).toEqual({
    configuration_ids: ['recursive-256-20'],
    question_limit: 3,
  })
})

it('warns when the trend joins runs with different questions', async () => {
  fakeServer({
    'GET /configurations': () => [200, configurations],
    'GET /evaluations': () => [200, [makeRun({ id: 2, question_count: 1 }), makeRun({ id: 1 })]],
  })
  renderPage(<EvaluationPage />)
  expect(await screen.findByText(/no usaron las mismas preguntas/)).toBeInTheDocument()
})
