import { CheckCircle2, Lock, Play, Sparkles } from 'lucide-react'
import { MISSIONS } from '../data/missions'
import { CATEGORY_META } from '../data/shortcuts'
import { isMissionUnlocked } from '../features/game/missionEngine'
import { useGameProgress } from '../hooks/useGameProgress'

export function MissionsPage() {
  const {
    completedMissions,
    setSelectedMissionId,
    setCurrentPage,
  } = useGameProgress()

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
            Mission Selection
          </h1>
          <p className="text-sm text-slate-400">
            10 structured challenges taking you from line jumps to ZLE bindkey engineering.
          </p>
        </div>
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/40 px-4 py-2 text-xs font-mono text-cyan-200">
          Completed: {completedMissions.length} / {MISSIONS.length}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {MISSIONS.map((mission) => {
          const completed = completedMissions.includes(mission.id)
          const unlocked = isMissionUnlocked(mission, completedMissions)

          return (
            <div
              key={mission.id}
              className={`glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 transition ${
                completed
                  ? 'border-emerald-500/40'
                  : unlocked
                    ? 'border-cyan-500/35 hover:border-cyan-400/60'
                    : 'opacity-70 border-slate-800'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-900 border border-slate-700 px-2.5 py-0.5 text-[11px] font-mono text-cyan-300">
                    MISSION {mission.number} · {mission.difficulty.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-emerald-300">
                      +{mission.xpReward} XP
                    </span>
                    {completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : !unlocked ? (
                      <Lock className="h-4 w-4 text-slate-500" />
                    ) : (
                      <Sparkles className="h-4 w-4 text-cyan-400" />
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    {mission.title}
                  </h2>
                  <div className="text-xs text-purple-300 font-medium">
                    {CATEGORY_META[mission.category].label} — {mission.subtitle}
                  </div>
                </div>

                <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                  {mission.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                <span className="text-xs font-mono text-slate-400">
                  {mission.steps.length} steps
                </span>
                <div className="flex gap-2">
                  {!unlocked && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMissionId(mission.id)
                        setCurrentPage('training')
                      }}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400/40"
                    >
                      Preview
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMissionId(mission.id)
                      setCurrentPage('training')
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      unlocked
                        ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>
                      {completed ? 'Replay' : unlocked ? 'Start Mission' : 'Skip Lock & Play'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
