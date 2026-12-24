import { useQuery } from '@tanstack/react-query'
import { opsClient, type Schemas } from '@/features/rag-ops/api/client.ts'
import {
  get,
  isActive,
  POLL_MS,
  useOpsMutation,
  useRefreshWhenDone,
} from '@/features/rag-ops/api/queries.ts'

export type Evaluation = Schemas['EvaluationResponse']

export const hasResults = ({ status }: Evaluation) =>
  status === 'completed' || status === 'completed_with_errors'

/** The most recent finished run of each configuration, with production first. */
export function latestByConfiguration(runs: Evaluation[]): Evaluation[] {
  const latest = new Map<string, Evaluation>()
  for (const run of runs) {
    if (hasResults(run) && !latest.has(run.configuration_id)) latest.set(run.configuration_id, run)
  }
  return [...latest.values()].sort((a, b) => Number(b.is_production) - Number(a.is_production))
}

export function useEvaluations() {
  const query = useQuery({
    queryKey: ['ops', 'evaluations'],
    queryFn: () => get<Evaluation[]>('/evaluations', { limit: 500 }),
    refetchInterval: ({ state }) => (state.data?.some(isActive) ? POLL_MS : false),
  })
  useRefreshWhenDone(query.data?.some(isActive) ?? false)
  return query
}

export function useEvaluation(id: number) {
  const query = useQuery({
    queryKey: ['ops', 'evaluation', id],
    queryFn: () => get<Evaluation>(`/evaluations/${id}`),
    refetchInterval: ({ state }) => (state.data && isActive(state.data) ? POLL_MS : false),
  })
  useRefreshWhenDone(query.data ? isActive(query.data) : false)
  return query
}

/** 'answered' is part of the key so new answers are read as the run advances. */
export const useCases = (id: number, answered: number) =>
  useQuery({
    queryKey: ['ops', 'evaluation', id, 'cases', answered],
    queryFn: () => get<Schemas['EvaluationCase'][]>(`/evaluations/${id}/cases`),
    placeholderData: (previous) => previous,
  })

export const useDataset = () =>
  useQuery({
    queryKey: ['ops', 'dataset'],
    queryFn: () => get<Schemas['DatasetResponse']>('/evaluations/dataset'),
  })

export const useCreateEvaluations = () =>
  useOpsMutation(
    async (body: Schemas['CreateEvaluationRequest']) =>
      (await opsClient.post<Evaluation[]>('/evaluations', body)).data,
  )

export const useEvaluationAction = (id: number, action: 'cancel' | 'retry') =>
  useOpsMutation(
    async () => (await opsClient.post<Evaluation>(`/evaluations/${id}/${action}`)).data,
  )
