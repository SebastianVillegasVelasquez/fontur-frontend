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
