import {
  Award,
  BookOpen,
  Brain,
  Clock,
  Cpu,
  Dumbbell,
  Flame,
  Flag,
  Gauge,
  Keyboard,
  Target,
  Timer,
  TrendingUp,
} from 'lucide-react'
import { useGameProgress } from '../hooks/useGameProgress'
import { CATEGORY_META } from '../data/shortcuts'
import { MISSIONS } from '../data/missions'
import { ProgressRing } from '../components/ProgressBar/ProgressRing'

export function DashboardPage() {
  const {
    xp,
    completedMissions,
    learnedShortcuts,
    unlockedAchievements,
    totalTimePracticingSec,
    dailyStreak,
    levelInfo,
    accuracy,
    avgResponseMs,
    weakestCategory,
    nextMission,
    missionCompletionPct,
    setCurrentPage,
    setSelectedMissionId,
  } = useGameProgress()

  const mins = Math.floor(totalTimePracticingSec / 60)
  const secs = totalTimePracticingSec % 60

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
            Command Center Dashboard
          </h1>
          <p className="text-sm text-slate-400">
            Track your zsh mastery, accuracy, and daily terminal streak.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedMissionId(nextMission.id)
            setCurrentPage('training')
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:brightness-110 transition"
        >
          <Cpu className="h-4 w-4" />
          <span>Continue: Mission {nextMission.number}</span>
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-panel-bright rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Player Level &amp; XP
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              Level {levelInfo.level}
            </div>
            <div className="mt-1 font-mono text-xs text-cyan-300">
              {xp} total XP ({levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} to next)
            </div>
          </div>
          <ProgressRing
            percent={levelInfo.percent}
            size={74}
            strokeWidth={7}
            label={`Lv${levelInfo.level}`}
          />
        </div>

        <div className="glass-panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Missions Completed
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {completedMissions.length} / {MISSIONS.length}
            </div>
            <div className="mt-1 font-mono text-xs text-purple-300">
              {learnedShortcuts.length} shortcuts practiced
            </div>
          </div>
          <ProgressRing
            percent={missionCompletionPct}
            size={74}
            strokeWidth={7}
            color="purple"
          />
        </div>

        <div className="glass-panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400">
              Accuracy &amp; Speed
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {accuracy}%
            </div>
            <div className="mt-1 font-mono text-xs text-emerald-300">
              Avg response: {avgResponseMs > 0 ? `${avgResponseMs} ms` : '—'}
            </div>
          </div>
          <ProgressRing
            percent={accuracy}
            size={74}
            strokeWidth={7}
            color="emerald"
          />
        </div>

        <div className="glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-slate-400">
              Practice Streak
            </span>
            <Flame className="h-5 w-5 text-amber-400" />
          </div>
          <div className="font-display text-2xl font-bold text-white">
            {dailyStreak} {dailyStreak === 1 ? 'Day' : 'Days'}
          </div>
          <div className="flex items-center gap-1.5 font-mono text-xs text-slate-300">
            <Clock className="h-3.5 w-3.5 text-cyan-400" />
            <span>
              Time practicing: {mins}m {secs}s
            </span>
          </div>
        </div>
      </div>

      {/* Recommended Next Mission & Weakest Category */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="glass-panel-bright rounded-2xl p-6 lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-950/60 px-3 py-0.5 text-[11px] font-mono text-cyan-200">
              <Target className="h-3.5 w-3.5" />
              <span>Recommended Next Mission</span>
            </div>
            <h2 className="font-display text-xl font-bold text-white">
              Mission {nextMission.number}: {nextMission.title}
            </h2>
            <p className="text-sm text-slate-300">{nextMission.description}</p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-mono text-slate-400">
              <span>Category: {CATEGORY_META[nextMission.category].label}</span>
              <span>·</span>
              <span className="text-emerald-300">+{nextMission.xpReward} XP</span>
              <span>·</span>
              <span>{nextMission.steps.length} interactive steps</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedMissionId(nextMission.id)
                setCurrentPage('training')
              }}
              className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-300 transition"
            >
              Launch Mission {nextMission.number}
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage('missions')}
              className="rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2 text-sm font-medium text-slate-200 hover:border-cyan-400/40 transition"
            >
              View All 10 Missions
            </button>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 lg:col-span-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-slate-400">
              <TrendingUp className="h-4 w-4 text-purple-400" />
              <span>Skill Diagnostic</span>
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              {weakestCategory
                ? `Focus Area: ${CATEGORY_META[weakestCategory].label}`
                : 'Ready to Calibrate'}
            </h3>
            <p className="text-sm text-slate-300">
              {weakestCategory
                ? CATEGORY_META[weakestCategory].description
                : 'Complete a few Learn exercises or Missions to identify your weakest shortcut category.'}
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Award className="h-4 w-4 text-amber-400" />
              <span>
                <strong>{unlockedAchievements.length}</strong> achievements unlocked
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCurrentPage('stats')}
              className="text-xs font-semibold text-cyan-300 hover:underline"
            >
              Inspect Stats →
            </button>
          </div>
        </div>
      </div>

      {/* Mode Launchers */}
      <div>
        <h2 className="font-display text-lg font-semibold text-white mb-3">
          Training Modes
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              id: 'learn' as const,
              icon: BookOpen,
              title: 'Mode A · Learn',
              desc: 'Step-by-step guided lessons with animated 3D key demonstrations.',
            },
            {
              id: 'practice' as const,
              icon: Dumbbell,
              title: 'Mode B · Practice Arena',
              desc: 'Unlimited sandbox with no timer for freeform ZLE drills.',
            },
            {
              id: 'time-attack' as const,
              icon: Timer,
              title: 'Mode C · Time Attack',
              desc: '60-second speed gauntlet testing accuracy and response speed.',
            },
            {
              id: 'typing' as const,
              icon: Gauge,
              title: 'Speed Typing · WPM',
              desc: 'Monkeytype-style typing flow for English words, zsh commands, and quotes.',
            },
            {
              id: 'missions' as const,
              icon: Flag,
              title: 'Mode D · Missions',
              desc: '10 structured scenarios from basic navigation to bindkey.',
            },
            {
              id: 'memory' as const,
              icon: Brain,
              title: 'Mode E · Keyboard Memory',
              desc: 'Randomized blind recall challenges without visual hints.',
            },
            {
              id: 'tester' as const,
              icon: Keyboard,
              title: 'Diagnostic · Keyboard Tester',
              desc: 'Verify physical key codes, Option/Meta, and Ctrl+Space capture.',
            },
          ].map((m) => {
            const Icon = m.icon
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setCurrentPage(m.id)}
                className="glass-panel rounded-2xl p-4 text-left hover:border-cyan-400/50 transition group"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-cyan-500/15 border border-cyan-400/25 p-2.5 text-cyan-300 group-hover:bg-cyan-500/25 transition">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white">
                      {m.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">{m.desc}</div>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
