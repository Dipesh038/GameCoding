interface ProgressRingProps {
  percent: number
  size?: number
  strokeWidth?: number
  label?: string
  subLabel?: string
  color?: 'cyan' | 'purple' | 'emerald'
}

export function ProgressRing({
  percent,
  size = 96,
  strokeWidth = 8,
  label,
  subLabel,
  color = 'cyan',
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  const strokeColor =
    color === 'purple'
      ? '#a855f7'
      : color === 'emerald'
        ? '#10b981'
        : '#22d3ee'

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(148, 163, 184, 0.16)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500 ease-out"
          style={{ filter: `drop-shadow(0 0 6px ${strokeColor})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-lg font-bold text-white leading-none">
          {label ?? `${clamped}%`}
        </span>
        {subLabel && (
          <span className="mt-0.5 text-[10px] uppercase tracking-wider text-slate-400">
            {subLabel}
          </span>
        )}
      </div>
    </div>
  )
}
