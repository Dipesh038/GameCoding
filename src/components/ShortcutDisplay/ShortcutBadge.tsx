interface ShortcutBadgeProps {
  comboDisplay: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'cyan' | 'purple' | 'emerald' | 'rose'
}

export function ShortcutBadge({
  comboDisplay,
  size = 'md',
  variant = 'cyan',
}: ShortcutBadgeProps) {
  const steps = comboDisplay.split('→').map((s) => s.trim())

  const borderClass =
    variant === 'purple'
      ? 'border-purple-400/40 bg-purple-950/50 text-purple-200'
      : variant === 'emerald'
        ? 'border-emerald-400/40 bg-emerald-950/50 text-emerald-200'
        : variant === 'rose'
          ? 'border-rose-400/40 bg-rose-950/50 text-rose-200'
          : 'border-cyan-400/40 bg-cyan-950/50 text-cyan-100'

  const padClass =
    size === 'sm'
      ? 'px-1.5 py-0.5 text-[11px]'
      : size === 'lg'
        ? 'px-3 py-1.5 text-sm font-semibold'
        : 'px-2 py-1 text-xs font-medium'

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {steps.map((step, sIdx) => (
        <span key={`${step}-${sIdx}`} className="inline-flex items-center gap-1">
          {sIdx > 0 && <span className="text-slate-400 text-xs">then</span>}
          {step.split('+').map((part, pIdx) => (
            <span key={`${part}-${pIdx}`} className="inline-flex items-center gap-1">
              {pIdx > 0 && <span className="text-slate-500 text-xs">+</span>}
              <kbd
                className={`rounded-md border font-mono shadow-inner ${borderClass} ${padClass}`}
              >
                {part.trim()}
              </kbd>
            </span>
          ))}
        </span>
      ))}
    </span>
  )
}
