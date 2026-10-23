import type { JSX } from 'react'

/**
 * Renders a styled dropdown select for choosing a numeric parameter.
 * Used for both chunk size and chunk overlap configuration.
 */
export const ChunkingParameters = ({
  inputName,
  chunkingParameters,
  value,
  callback,
}: {
  inputName: string
  chunkingParameters: Array<number>
  value: number | null
  callback: (value: number) => void
}): JSX.Element => {
  const isUnavailable = chunkingParameters.length === 0

  return (
    <div className="relative w-full">
      <select
        name={inputName}
        value={isUnavailable ? '' : (value ?? '')}
        disabled={isUnavailable}
        onChange={(e) => callback(Number(e.target.value))}
        className="h-11 w-full cursor-pointer appearance-none rounded-xl border-2 border-[#2A2119] bg-[#FFFDF7]
                           pl-3.5 pr-11 text-base font-bold text-[#2A2119] shadow-[3px_3px_0_#2A2119]
                           focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2A2119]
                           disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isUnavailable ? (
          <option value="">No disponible</option>
        ) : (
          chunkingParameters.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))
        )}
      </select>
      <svg
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#2A2119"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>
  )
}
