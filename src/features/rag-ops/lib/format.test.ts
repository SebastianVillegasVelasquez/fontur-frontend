import { expect, it } from 'vitest'
import {
  elapsedMs,
  formatDuration,
  formatRelative,
  jobProgress,
} from '@/features/rag-ops/lib/format.ts'

it.each([
  [null, '—'],
  [480, '480 ms'],
  [2_340, '2,3 s'],
  [59_990, '1 min'],
  [3_900_000, '1 h 5 min'],
])('formats %s ms as %s', (ms, text) => {
  expect(formatDuration(ms)).toBe(text)
})

it('tells how long ago something happened', () => {
  const now = Date.parse('2026-12-23T12:00:00Z')
  expect(formatRelative('2026-12-23T11:55:00Z', now)).toBe('hace 5 minutos')
  expect(formatRelative('2026-12-22T12:00:00Z', now)).toBe('ayer')
})

it('measures a job until now while it runs', () => {
  const started_at = '2026-12-23T12:00:00Z'
  expect(elapsedMs({ started_at: null, finished_at: null })).toBeNull()
  expect(elapsedMs({ started_at, finished_at: null }, Date.parse(started_at) + 5_000)).toBe(5_000)
})

it('has no progress before the documents are known', () => {
  const counts = { failed: 0, skipped: 0, new: 0, modified: 0, unchanged: 0, deleted: 0 }
  expect(jobProgress({ counts: { ...counts, total: 0, pending: 0 } })).toBeNull()
  expect(jobProgress({ counts: { ...counts, total: 4, pending: 1 } })).toBe(0.75)
})
