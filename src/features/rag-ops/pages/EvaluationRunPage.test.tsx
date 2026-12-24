import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import type { Schemas } from '@/features/rag-ops/api/client.ts'
import EvaluationRunPage from '@/features/rag-ops/pages/EvaluationRunPage.tsx'
import { makeRun } from '@/features/rag-ops/test/fixtures.ts'
import { fakeServer, renderPage } from '@/features/rag-ops/test/server.tsx'

const makeCase = (question: string, value: number): Schemas['EvaluationCase'] => ({
  question_id: question,
  question,
  reference: 'referencia',
  answer: 'respuesta',
  contexts: [{ source: 'a.md', text: 'contexto' }],
  metrics: [{ key: 'faithfulness', value, passed: value >= 0.85 }],
  error: null,
})

it('shows first what does not reach the thresholds, and completes the run', async () => {
  fakeServer({
    'GET /evaluations/1': () => [
      200,
      makeRun({ status: 'failed', error_code: 'llm_quota', gate: null }),
    ],
    'GET /evaluations/1/cases': () => [200, [makeCase('floja', 0.2), makeCase('buena', 0.9)]],
    'POST /evaluations/1/retry': () => [409, {}],
  })
  renderPage(<EvaluationRunPage />, '/ops/evaluation/:runId', '/ops/evaluation/1')

  expect(await screen.findByText(/Se agotó la cuota/)).toBeInTheDocument()
  expect(await screen.findAllByText('floja')).not.toHaveLength(0)
  expect(screen.queryAllByText('buena')).toHaveLength(0)
  await userEvent.click(screen.getByRole('checkbox', { name: 'Solo los que no cumplen' }))
  expect(screen.queryAllByText('buena')).not.toHaveLength(0)

  await userEvent.click(screen.getByRole('button', { name: 'Completar lo que falta' }))
  expect(await screen.findByText(/Las preguntas cambiaron/)).toBeInTheDocument()
})
