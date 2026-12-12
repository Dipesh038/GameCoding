import { KeyboardPlatform } from '../../types'
import { getKeyboardRows } from '../../data/keyboardLayouts'

export interface KeyboardVisualProps {
  platform: KeyboardPlatform
  pressedCodes: Set<string>
  highlightedCodes?: Set<string>
  errorCodes?: Set<string>
  successCodes?: Set<string>
  compact?: boolean
}

export function KeyboardFallback2D({
  platform,
  pressedCodes,
  highlightedCodes = new Set(),
  errorCodes = new Set(),
  successCodes = new Set(),
  compact = false,
}: KeyboardVisualProps) {
  const rows = getKeyboardRows(platform)

  return (
    <div
      className={`glass-panel rounded-2xl border border-cyan-500/25 ${
        compact ? 'p-3' : 'p-4'
      } select-none`}
      aria-label="Interactive mechanical keyboard visualization"
    >
      <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400">
        <span>
          {platform === 'macos' ? 'macOS ANSI Layout' : 'Windows / Linux Layout'}
        </span>
        <span className="text-cyan-400/90">Live Key Sync</span>
      </div>
      <div className="flex flex-col gap-1.5">
        {rows.map((row, rowIdx) => (
          <div key={rowIdx} className="flex gap-1.5">
            {row.map((key) => {
              const isPressed = pressedCodes.has(key.code)
              const isHighlighted = highlightedCodes.has(key.code)
              const isError = errorCodes.has(key.code)
              const isSuccess = successCodes.has(key.code)

              let stateClasses =
                'bg-slate-900/90 border-slate-700/80 text-slate-200 shadow-[0_4px_0_0_rgba(15,23,42,0.95)]'
              if (isError) {
                stateClasses =
                  'bg-rose-600/85 border-rose-300 text-white translate-y-[2px] shadow-[0_0_16px_rgba(244,63,94,0.75)]'
              } else if (isSuccess) {
                stateClasses =
                  'bg-emerald-600/85 border-emerald-300 text-white translate-y-[2px] shadow-[0_0_16px_rgba(16,185,129,0.75)]'
              } else if (isPressed) {
                stateClasses =
                  'bg-cyan-500/90 border-cyan-200 text-slate-950 font-bold translate-y-[3px] shadow-[0_0_18px_rgba(34,211,238,0.85)]'
              } else if (isHighlighted) {
                stateClasses =
                  'bg-cyan-950/90 border-cyan-400 text-cyan-200 shadow-[0_0_14px_rgba(34,211,238,0.45)] animate-pulse'
              }

              return (
                <div
                  key={key.id}
                  style={{ flexGrow: key.width, flexBasis: 0 }}
                  className={`flex flex-col items-center justify-center rounded-lg border font-mono transition-all duration-75 ${
                    compact ? 'h-9 text-[10px]' : 'h-11 text-xs'
                  } ${stateClasses}`}
                >
                  {key.subLabel && (
                    <span className="text-[9px] opacity-75 leading-none mb-0.5">
                      {key.subLabel}
                    </span>
                  )}
                  <span className="leading-none truncate max-w-full px-1">
                    {key.label}
                  </span>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
