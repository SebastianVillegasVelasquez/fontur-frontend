import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { getOperatorKey, setOperatorKey } from '@/features/rag-ops/api/operator-key.ts'
import { opsClient } from '@/features/rag-ops/api/client.ts'
import { OperatorGate } from '@/features/rag-ops/components/OperatorGate.tsx'
import { fakeServer, renderPage } from '@/features/rag-ops/test/server.tsx'

afterEach(() => sessionStorage.clear())

const enter = async (key: string) => {
  await userEvent.clear(screen.getByLabelText('Clave de operador'))
  await userEvent.type(screen.getByLabelText('Clave de operador'), key)
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

it('opens the console only with the right key', async () => {
  fakeServer({
    'GET /session': ({ headers }) =>
      headers.get('Authorization') === 'Bearer good' ? [204, null] : [401, {}],
  })
  renderPage(<OperatorGate>consola</OperatorGate>)

  await enter('bad')
  expect(await screen.findByRole('alert')).toHaveTextContent('Clave incorrecta')
  expect(getOperatorKey()).toBeNull()

  await enter('good')
  expect(await screen.findByText('consola')).toBeInTheDocument()
})

it('does not reveal that the server has no key', async () => {
  fakeServer({ 'GET /session': () => [503, { detail: 'OPS_API_KEY is not configured' }] })
  renderPage(<OperatorGate>consola</OperatorGate>)
  await enter('any')
  expect((await screen.findByRole('alert')).textContent).toBe('Clave incorrecta.')
})

it('asks for the key again when the server stops accepting it', async () => {
  fakeServer({ 'GET /summary': () => [401, {}] })
  setOperatorKey('old')
  renderPage(<OperatorGate>consola</OperatorGate>)
  await opsClient.get('/summary').catch(() => undefined)
  expect(await screen.findByLabelText('Clave de operador')).toBeInTheDocument()
})
