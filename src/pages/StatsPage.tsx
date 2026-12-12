import { Award, CheckCircle2, Lock, TrendingUp } from 'lucide-react'
import { ACHIEVEMENTS } from '../data/achievements'
import { CATEGORY_META, SHORTCUTS } from '../data/shortcuts'
import { useGameProgress } from '../hooks/useGameProgress'
import { ShortcutCategory } from '../types'
import { ShortcutBadge } from '../components/ShortcutDisplay/ShortcutBadge'

export function StatsPage() {
  const {
    xp,
    levelInfo,
    accuracy,
    avgResponseMs,
    totalAttempts,
    totalSuccesses,
    unlockedAchievements,
    shortcutStats,
    bestTimeAttackScore,
    bestMemoryStreak,
    bestTypingWpm,
  } = useGameProgress()

  const categories = Object.keys(CATEGORY_META) as ShortcutCategory[]

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
          Statistics &amp; Achievements
        </h1>
        <p className="text-sm text-slate-400">
          Detailed telemetry across every ZLE shortcut category and earned badges.
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-slate-400 uppercase">Rank &amp; XP</div>
          <div className="mt-1 font-display text-2xl font-bold text-white">
            Lv.{levelInfo.level} · {xp} XP
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-slate-400 uppercase">Overall Accuracy</div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-300">
            {accuracy}% ({totalSuccesses}/{totalAttempts})
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-slate-400 uppercase">Avg Response Time</div>
          <div className="mt-1 font-display text-2xl font-bold text-cyan-300">
            {avgResponseMs > 0 ? `${avgResponseMs} ms` : '—'}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-slate-400 uppercase">High Scores</div>
          <div className="mt-1 font-mono text-sm text-purple-300">
            Typing: <strong>{bestTypingWpm} WPM</strong> · Time Attack:{' '}
            <strong>{bestTimeAttackScore}</strong> · Memory:{' '}
            <strong>{bestMemoryStreak}</strong>
          </div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-400" />
          <h2 className="font-display text-lg font-bold text-white">
            Achievements ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedAchievements.includes(ach.id)
            return (
              <div
                key={ach.id}
                className={`rounded-2xl border p-4 transition ${
                  unlocked
                    ? 'glass-panel-bright border-amber-400/50'
                    : 'glass-panel border-slate-800 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-amber-300">
                    +{ach.xpBonus} XP
                  </span>
                  {unlocked ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Lock className="h-4 w-4 text-slate-500" />
                  )}
                </div>
                <div className="mt-2 font-display text-base font-bold text-white">
                  {ach.title}
                </div>
                <p className="mt-1 text-xs text-slate-300">{ach.description}</p>
                <div className="mt-2 text-[11px] font-mono text-cyan-300">
                  {ach.conditionText}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-cyan-400" />
          <h2 className="font-display text-lg font-bold text-white">
            Category Mastery
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {categories.map((cat) => {
            const items = SHORTCUTS.filter((s) => s.category === cat)
            let attempts = 0
            let successes = 0
            items.forEach((s) => {
              const st = shortcutStats[s.id]
              if (st) {
                attempts += st.attempts
                successes += st.successes
              }
            })
            const pct = attempts === 0 ? 0 : Math.round((successes / attempts) * 100)
            return (
              <div
                key={cat}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    {CATEGORY_META[cat].label}
                  </span>
                  <span className="font-mono text-cyan-300">
                    {attempts === 0 ? 'Unpracticed' : `${pct}% (${successes}/${attempts})`}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {items.slice(0, 4).map((s) => (
                    <ShortcutBadge
                      key={s.id}
                      comboDisplay={s.defaultCombo.display}
                      size="sm"
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
