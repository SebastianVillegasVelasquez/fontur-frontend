import { useEffect, useRef } from 'react'
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { opsClient, type Schemas } from '@/features/rag-ops/api/client.ts'

export type TimeWindow = Schemas['OpsSummary']['window']
export type Job = Schemas['IngestionJobResponse']
export type JobStatus = Job['status']

const POLL_MS = 2_000

export const isActive = (item: { status: JobStatus }) =>
  item.status === 'queued' || item.status === 'running'

const get = async <T>(url: string, params?: object) =>
  (await opsClient.get<T>(url, { params })).data

/** Work that ended may have changed any figure, so everything is read again. */
export function useRefreshWhenDone(active: boolean) {
  const queryClient = useQueryClient()
  const wasActive = useRef(active)
  useEffect(() => {
    if (wasActive.current && !active) void queryClient.invalidateQueries({ queryKey: ['ops'] })
    wasActive.current = active
  }, [active, queryClient])
}

export const useSummary = (window: TimeWindow) =>
  useQuery({
    queryKey: ['ops', 'summary', window],
    queryFn: () => get<Schemas['OpsSummary']>('/summary', { window }),
    placeholderData: keepPreviousData,
  })

export const useConfigurations = () =>
  useQuery({
    queryKey: ['ops', 'configurations'],
    queryFn: () => get<Schemas['ConfigurationSummary'][]>('/configurations'),
  })

export const useIndexHealth = () =>
  useQuery({
    queryKey: ['ops', 'index-health'],
    queryFn: () => get<Schemas['IndexHealth']>('/index-health'),
  })

export function useJobs(limit: number) {
  const query = useInfiniteQuery({
    queryKey: ['ops', 'jobs', limit],
    queryFn: ({ pageParam }) =>
      get<Schemas['IngestionJobPage']>('/ingestion-jobs', {
        limit,
        cursor: pageParam ?? undefined,
      }),
    initialPageParam: null as number | null,
    getNextPageParam: (page) => page.next_cursor,
    refetchInterval: ({ state }) =>
      state.data?.pages.some((page) => page.items.some(isActive)) ? POLL_MS : false,
  })
  const jobs = query.data?.pages.flatMap((page) => page.items)
  useRefreshWhenDone(jobs?.some(isActive) ?? false)
  return { ...query, jobs }
}

export const useStartReconciliation = () =>
  useOpsMutation(async () => (await opsClient.post<Job>('/index-health/reconciliations')).data)

export function useEvaluations() {
  const query = useQuery({
    queryKey: ['ops', 'evaluations'],
    queryFn: () => get<Schemas['EvaluationResponse'][]>('/evaluations', { limit: 500 }),
    refetchInterval: ({ state }) => (state.data?.some(isActive) ? POLL_MS : false),
  })
  useRefreshWhenDone(query.data?.some(isActive) ?? false)
  return query
}

export const useSource = () =>
  useQuery({
    queryKey: ['ops', 'source'],
    queryFn: () => get<Schemas['SourceResponse']>('/source'),
  })

export function useJob(id: number) {
  const query = useQuery({
    queryKey: ['ops', 'job', id],
    queryFn: () => get<Job>(`/ingestion-jobs/${id}`),
    refetchInterval: ({ state }) => (state.data && isActive(state.data) ? POLL_MS : false),
  })
  useRefreshWhenDone(query.data ? isActive(query.data) : false)
  return query
}

export type DocumentStatus = Schemas['IngestionDocumentResponse']['status']
export const PAGE_SIZE = 50

export const useJobDocuments = (
  id: number,
  { status, offset, isLive }: { status: DocumentStatus | ''; offset: number; isLive: boolean },
) =>
  useQuery({
    queryKey: ['ops', 'job', id, 'documents', status, offset],
    queryFn: () =>
      get<Schemas['IngestionDocumentPage']>(`/ingestion-jobs/${id}/documents`, {
        status: status || undefined,
        offset,
        limit: PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
    refetchInterval: isLive ? POLL_MS : false,
  })

/** Asks for a new job, or for a change in one, and returns it. */
export const useJobAction = <TBody = void>(url: string) =>
  useOpsMutation(async (body: TBody) => (await opsClient.post<Job>(url, body ?? undefined)).data)

/** A change that makes every figure of the console stale. */
export function useOpsMutation<TData, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['ops'] }),
  })
}
