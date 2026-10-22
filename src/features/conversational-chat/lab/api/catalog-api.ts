import type { CatalogAttributes } from '@/features/conversational-chat/lab/types/catalog-types.ts'
import { apiClient } from '@/shared/lib/apiClient.ts'
import { queryOptions } from '@tanstack/react-query'

async function fetchCatalog(signal: AbortSignal): Promise<Array<CatalogAttributes>> {
  const res = await apiClient.get('/lab/catalog', { signal })
  return res.data
}

export const catalogQueryOptions = queryOptions({
  queryKey: ['experiments', 'catalog'],
  queryFn: ({ signal }) => fetchCatalog(signal),
  staleTime: 10 * 60 * 1000,
})
