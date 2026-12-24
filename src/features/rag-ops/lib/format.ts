import type { Job } from '@/features/rag-ops/api/queries.ts'

const LOCALE = 'es-CO'
export const DASH = '—'

const integer = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 })
const percent = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 1 })
const score = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const signedScore = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero',
})
const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })
const dateTime = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short' })
const shortDay = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

type Maybe = number | null | undefined

export const formatInt = (n: Maybe) => (n == null ? DASH : integer.format(n))
export const formatPercent = (n: Maybe) => (n == null ? DASH : percent.format(n))
export const formatScore = (n: Maybe) => (n == null ? DASH : score.format(n))
export const formatDelta = (n: number) => signedScore.format(n)
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))
/** A calendar day, 'YYYY-MM-DD', which has no time zone. */
export const formatDay = (day: string) => shortDay.format(new Date(`${day}T00:00:00Z`))

export function formatDuration(ms: Maybe): string {
  if (ms == null) return DASH
  if (ms < 1_000) return `${integer.format(ms)} ms`
  const seconds = ms / 1_000
  if (seconds < 59.95) return `${seconds.toLocaleString(LOCALE, { maximumFractionDigits: 1 })} s`
  const minutes = Math.round(seconds / 60)
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`
}

export function formatBytes(bytes: number): string {
  if (bytes < 1_024) return `${bytes} B`
  const kb = bytes / 1_024
  if (kb < 1_024) return `${integer.format(kb)} KB`
  return `${(kb / 1_024).toLocaleString(LOCALE, { maximumFractionDigits: 1 })} MB`
}

export function formatRelative(iso: string, now = Date.now()): string {
  const minutes = Math.round((new Date(iso).getTime() - now) / 60_000)
  if (Math.abs(minutes) < 60) return relative.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return relative.format(hours, 'hour')
  return relative.format(Math.round(hours / 24), 'day')
}

type Timed = Pick<Job, 'started_at' | 'finished_at'>

export function elapsedMs({ started_at, finished_at }: Timed, now = Date.now()): number | null {
  if (!started_at) return null
  return (finished_at ? new Date(finished_at).getTime() : now) - new Date(started_at).getTime()
}

/** Share of the documents already handled, whatever the result was. */
export function jobProgress({ counts }: Pick<Job, 'counts'>): number | null {
  return counts.total ? (counts.total - counts.pending) / counts.total : null
}
