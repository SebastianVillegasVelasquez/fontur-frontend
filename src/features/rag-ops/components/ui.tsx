import type { ComponentProps, ReactNode } from 'react'
import { Button } from '@/components/ui/button.tsx'
import { errorDetail } from '@/features/rag-ops/api/client.ts'
import type { Tone } from '@/features/rag-ops/lib/labels.ts'

const TONE: Record<Tone, string> = {
  success: 'bg-success-subtle text-success',
  warning: 'bg-warning-subtle text-warning',
  danger: 'bg-danger-subtle text-danger',
  brand: 'bg-accent-subtle text-accent-hover',
  neutral: 'bg-neutral-subtle text-neutral',
}

/** Always carries text: the colour never tells the state by itself. */
export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-xs font-semibold whitespace-nowrap ${TONE[tone]}`}
    >
      <span aria-hidden="true" className="size-[7px] rounded-full bg-current" />
      {children}
    </span>
  )
}

export function Card({
  title,
  action,
  children,
  className = '',
}: {
  title: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={`flex min-w-0 flex-col rounded-[10px] border border-line bg-surface ${className}`}
    >
      <header className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line px-4 py-2.5">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  )
}

export function PageHeader({ children, actions }: { children: ReactNode; actions?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-6 py-2.5">
      <div className="flex min-w-0 flex-wrap items-center gap-3">{children}</div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export const PageBody = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-col gap-4 px-6 py-5">{children}</div>
)

export const PageTitle = ({ children }: { children: ReactNode }) => (
  <h1 className="text-lg font-semibold text-ink">{children}</h1>
)

export const Note = ({ children }: { children: ReactNode }) => (
  <p className="p-4 text-sm text-ink-muted">{children}</p>
)

export const Loading = () => (
  <p role="status" className="animate-pulse p-4 text-sm text-ink-muted">
    Cargando…
  </p>
)

export function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-2 p-4 text-sm text-ink-body">
      <p>No se pudo cargar esta sección.</p>
      {errorDetail(error) && <p className="text-xs text-ink-muted">{errorDetail(error)}</p>}
      <Button variant="outline" size="sm" onClick={onRetry}>
        Volver a cargar
      </Button>
    </div>
  )
}

export const FormError = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="text-sm text-danger">
    {children}
  </p>
)

export const Select = ({ className = '', ...props }: ComponentProps<'select'>) => (
  <select
    className={`h-8 max-w-full rounded-lg border border-line-strong bg-surface px-2 text-sm text-ink ${className}`}
    {...props}
  />
)

export const TableHead = ({ columns }: { columns: string[] }) => (
  <thead>
    <tr>
      {columns.map((column) => (
        <th
          key={column}
          scope="col"
          className="border-b border-line px-4 py-2.5 text-left text-xs font-semibold whitespace-nowrap text-ink-muted"
        >
          {column}
        </th>
      ))}
    </tr>
  </thead>
)

export const Cell = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <td className={`px-4 py-2.5 ${className}`}>{children}</td>
)

export function Progress({ value, label }: { value: number; label: string }) {
  const percent = Math.round(value * 100)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-1.5 overflow-hidden rounded-full bg-progress-track"
    >
      <div
        className="h-full rounded-full bg-brand transition-[width]"
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}
