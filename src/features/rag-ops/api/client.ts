import axios from 'axios'
import { getOperatorKey, setOperatorKey } from '@/features/rag-ops/api/operator-key.ts'
import type { components } from '@/features/rag-ops/api/schema.d.ts'

export type Schemas = components['schemas']

export const opsClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL ?? '/api/v1'}/ops`,
  timeout: 60_000,
})

opsClient.interceptors.request.use((config) => {
  const key = getOperatorKey()
  if (key && !config.headers.has('Authorization')) {
    config.headers.set('Authorization', `Bearer ${key}`)
  }
  return config
})

opsClient.interceptors.response.use(undefined, (error: unknown) => {
  // The key was changed on the server: ask for the new one.
  if (errorStatus(error) === 401) setOperatorKey(null)
  return Promise.reject(error)
})

export function errorStatus(error: unknown): number | null {
  return axios.isAxiosError(error) ? (error.response?.status ?? null) : null
}

/** Technical detail sent by the server, if it answered with a problem document. */
export function errorDetail(error: unknown): string | null {
  if (!axios.isAxiosError<Partial<Schemas['Problem']>>(error)) return null
  const detail = error.response?.data?.detail
  return typeof detail === 'string' ? detail : null
}

/** Checks a key before keeping it. */
export async function checkOperatorKey(key: string) {
  // Bytes outside latin-1 cannot travel in a header, so such a key is just wrong.
  if (!/^[\x21-\x7e]+$/.test(key)) return 'wrong'
  try {
    await opsClient.get('/session', { headers: { Authorization: `Bearer ${key}` } })
    return 'ok'
  } catch (error) {
    const status = errorStatus(error)
    // Older servers answer 503 when they have no key. The visitor must not learn that.
    return status === 401 || status === 503 ? 'wrong' : 'unreachable'
  }
}
