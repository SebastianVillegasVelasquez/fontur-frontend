import type { Schemas } from '@/features/rag-ops/api/client.ts'
import type { Evaluation } from '@/features/rag-ops/api/evaluations.ts'
import type { Job } from '@/features/rag-ops/api/queries.ts'

export const configurations: Schemas['ConfigurationSummary'][] = [
  {
    id: 'recursive-256-20',
    strategy: 'recursive',
    chunk_size: 256,
    chunk_overlap: 20,
    is_production: true,
    chunk_count: 10_400,
  },
  {
    id: 'sentence-512-50',
    strategy: 'sentence',
    chunk_size: 512,
    chunk_overlap: 50,
    is_production: false,
    chunk_count: 0,
  },
]

export const makeJob = (changes: Partial<Job> = {}): Job => ({
  id: 7,
  kind: 'bulk',
  status: 'completed',
  configuration_ids: ['recursive-256-20'],
  delete_missing: false,
  cancel_requested: false,
  created_at: '2026-12-23T12:00:00Z',
  started_at: '2026-12-23T12:00:00Z',
  finished_at: '2026-12-23T12:01:00Z',
  error_code: null,
  error_message: null,
  document_id: null,
  counts: {
    total: 2,
    pending: 0,
    failed: 0,
    skipped: 0,
    new: 2,
    modified: 0,
    unchanged: 0,
    deleted: 0,
  },
  ...changes,
})

export const makeRun = (changes: Partial<Evaluation> = {}): Evaluation => ({
  id: 1,
  status: 'completed',
  cancel_requested: false,
  configuration_id: 'recursive-256-20',
  is_production: true,
  dataset_version: 'abc',
  question_count: 30,
  answered_count: 30,
  incomplete_count: 0,
  below_threshold_count: 0,
  judge_model: 'llm',
  created_at: '2026-12-23T12:00:00Z',
  started_at: '2026-12-23T12:00:00Z',
  finished_at: '2026-12-23T12:30:00Z',
  error_code: null,
  error_message: null,
  metrics: [
    { key: 'faithfulness', value: 0.9, previous_value: null, threshold: 0.85, passed: true },
  ],
  gate: 'pass',
  ...changes,
})
