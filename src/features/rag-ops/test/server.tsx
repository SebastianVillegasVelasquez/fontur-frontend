import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { opsClient } from '@/features/rag-ops/api/client.ts'

type Reply = [status: number, body: unknown]
type Handler = (request: InternalAxiosRequestConfig) => Reply

/** Answers the requests of the console by 'METHOD /path'. */
export function fakeServer(handlers: Record<string, Handler>) {
  const requests: InternalAxiosRequestConfig[] = []
  opsClient.defaults.adapter = (config) => {
    requests.push(config)
    const route = `${config.method?.toUpperCase()} ${config.url}`
    const [status, data] = handlers[route]?.(config) ?? [404, { detail: route }]
    const response = { status, data, statusText: '', headers: {}, config }
    if (status < 400) return Promise.resolve(response)
    return Promise.reject(new AxiosError(route, undefined, config, null, response))
  }
  return requests
}

export function renderPage(element: ReactNode, path = '/', url = path) {
  const router = createMemoryRouter(
    [
      { path, element },
      { path: '*', element: null },
    ],
    {
      initialEntries: [url],
    },
  )
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}
