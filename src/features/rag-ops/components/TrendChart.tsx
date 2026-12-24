import { useLayoutEffect, useRef, useState } from 'react'

export interface TrendPoint {
  /** Text of the horizontal axis. */
  label: string
  /** Fuller text for the tooltip and the table, 'label' by default. */
  detail?: string
  value: number | null
}

const HEIGHT = 132
const TOP = 12
const BOTTOM = 20
const LEFT = 44
const RIGHT = 12

function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(480)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.max(200, entry.contentRect.width))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return { ref, width }
}

/** Smallest 1, 2 or 5 times a power of ten that is not below the value. */
function niceCeiling(value: number) {
  if (value <= 0) return 1
  const power = 10 ** Math.floor(Math.log10(value))
  return ([1, 2, 5, 10].find((step) => step * power >= value) ?? 10) * power
}

/** Splits at the missing values, so a gap is never drawn as a trend. */
function segments(points: { x: number; y: number | null }[]) {
  const found: { x: number; y: number }[][] = [[]]
  for (const { x, y } of points) {
    if (y === null) found.push([])
    else found.at(-1)!.push({ x, y })
  }
  return found.filter((segment) => segment.length > 0)
}

/** One series over time, with its values in a tooltip and in a table. */
export function TrendChart({
  title,
  points,
  kind,
  format,
  max,
  threshold,
}: {
  title: string
  points: TrendPoint[]
  kind: 'bars' | 'line'
  format: (value: number | null) => string
  max?: number
  threshold?: number
}) {
  const { ref, width } = useWidth()
  const [hovered, setHovered] = useState<number | null>(null)

  const top = max ?? niceCeiling(Math.max(0, ...points.map((point) => point.value ?? 0)))
  const slot = (width - LEFT - RIGHT) / Math.max(1, points.length)
  const base = HEIGHT - BOTTOM
  const x = (index: number) => LEFT + slot * (index + 0.5)
  const y = (value: number) => base - (value / top) * (base - TOP)
  const placed = points.map((point, index) => ({
    x: x(index),
    y: point.value === null ? null : y(point.value),
  }))
  const barWidth = Math.min(24, Math.max(1, slot - 2))
  const last = points.length - 1
  const active = hovered === null ? undefined : points[hovered]
  const detail = (point: TrendPoint) => point.detail ?? point.label

  return (
    <figure className="flex min-w-0 flex-col gap-1">
      <figcaption className="text-xs font-semibold text-ink-muted">{title}</figcaption>
      <div ref={ref} className="relative" onPointerLeave={() => setHovered(null)}>
        <svg width={width} height={HEIGHT} aria-hidden="true" className="block max-w-full">
          {[0, top / 2, top].map((tick) => (
            <g key={tick}>
              <line
                x1={LEFT}
                x2={width - RIGHT}
                y1={y(tick)}
                y2={y(tick)}
                stroke="var(--color-line)"
              />
              <text
                x={LEFT - 6}
                y={y(tick) + 4}
                textAnchor="end"
                fontSize="11"
                fill="var(--color-ink-muted)"
              >
                {format(tick)}
              </text>
            </g>
          ))}

          {kind === 'bars' &&
            placed.map(({ x: center, y: tip }, index) => {
              if (tip === null || tip >= base) return null
              const radius = Math.min(4, barWidth / 2, base - tip)
              const left = center - barWidth / 2
              return (
                <path
                  key={index}
                  d={`M${left} ${base}V${tip + radius}q0 ${-radius} ${radius} ${-radius}h${barWidth - 2 * radius}q${radius} 0 ${radius} ${radius}V${base}Z`}
                  fill="var(--color-brand)"
                  opacity={hovered === null || hovered === index ? 1 : 0.45}
                />
              )
            })}

          {threshold !== undefined && (
            <line
              x1={LEFT}
              x2={width - RIGHT}
              y1={y(threshold)}
              y2={y(threshold)}
              stroke="var(--color-ink-muted)"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />
          )}

          {kind === 'line' &&
            segments(placed).map((segment, index) => (
              <path
                key={index}
                d={segment.map((point, i) => `${i ? 'L' : 'M'}${point.x} ${point.y}`).join('')}
                fill="none"
                stroke="var(--color-brand)"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
          {kind === 'line' &&
            placed.map(({ x: cx, y: cy }, index) => {
              const isolated = placed[index - 1]?.y == null && placed[index + 1]?.y == null
              if (cy === null || !(isolated || hovered === index || points.length <= 12))
                return null
              return (
                <circle
                  key={index}
                  cx={cx}
                  cy={cy}
                  r="4"
                  fill="var(--color-brand)"
                  stroke="var(--color-surface)"
                  strokeWidth="2"
                />
              )
            })}

          {points[0] && (
            <text x={LEFT} y={HEIGHT - 5} fontSize="11" fill="var(--color-ink-muted)">
              {points[0].label}
            </text>
          )}
          {last > 0 && (
            <text
              x={width - RIGHT}
              y={HEIGHT - 5}
              textAnchor="end"
              fontSize="11"
              fill="var(--color-ink-muted)"
            >
              {points[last]!.label}
            </text>
          )}

          {points.map((_, index) => (
            <rect
              key={index}
              x={LEFT + slot * index}
              y={0}
              width={slot}
              height={HEIGHT}
              fill="transparent"
              onPointerEnter={() => setHovered(index)}
            />
          ))}
        </svg>
        {active && hovered !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-surface"
            style={
              x(hovered) > width / 2 ? { right: width - x(hovered) + 8 } : { left: x(hovered) + 8 }
            }
          >
            {detail(active)}:{' '}
            <strong>{active.value === null ? 'sin datos' : format(active.value)}</strong>
          </div>
        )}
      </div>
      <details className="text-xs text-ink-muted">
        <summary className="cursor-pointer">Ver tabla</summary>
        <div className="mt-1 max-h-48 overflow-y-auto">
          <table className="w-full tabular-nums">
            <caption className="sr-only">
              {title}
              {threshold !== undefined && `, umbral ${format(threshold)}`}
            </caption>
            <tbody>
              {points.map((point, index) => (
                <tr key={index} className="border-t border-line-subtle">
                  <th scope="row" className="py-1 text-left font-normal">
                    {detail(point)}
                  </th>
                  <td className="py-1 text-right text-ink">
                    {point.value === null ? 'Sin datos' : format(point.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
