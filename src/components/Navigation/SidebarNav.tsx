import {
  Activity,
  Award,
  BookOpen,
  Brain,
  Compass,
  Cpu,
  Dumbbell,
  Flag,
  Gauge,
  Keyboard,
  LayoutDashboard,
  Settings,
  Sliders,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { PageId } from '../../types'
import { useGameStore } from '../../stores/gameStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { getLevelProgress } from '../../features/game/scoringEngine'

interface NavItem {
  id: PageId
  label: string
  icon: typeof LayoutDashboard
  badge?: string
}

const NAV_ITEMS: NavItem[] = [
  { id: 'landing', label: 'Home', icon: Compass },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'training', label: '3D Command Rig', icon: Cpu, badge: '3D' },
  { id: 'learn', label: 'Learning Library', icon: BookOpen },
  { id: 'practice', label: 'Practice Arena', icon: Dumbbell },
  { id: 'missions', label: 'Missions', icon: Flag },
  { id: 'time-attack', label: 'Time Attack', icon: Timer },
  { id: 'typing', label: 'Speed Typing', icon: Gauge, badge: 'WPM' },
  { id: 'memory', label: 'Keyboard Memory', icon: Brain },
  { id: 'tester', label: 'Keyboard Tester', icon: Keyboard },
  { id: 'key-mapping', label: 'Key Mapping', icon: Sliders },
  { id: 'stats', label: 'Stats & Badges', icon: Award },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function SidebarNav() {
  const currentPage = useGameStore((s) => s.currentPage)
  const setCurrentPage = useGameStore((s) => s.setCurrentPage)
  const xp = useGameStore((s) => s.xp)
  const muted = useSettingsStore((s) => s.muted)
  const toggleMute = useSettingsStore((s) => s.toggleMute)

  const levelInfo = getLevelProgress(xp)

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-cyan-500/20 bg-[#050916]/95 backdrop-blur-xl z-30">
        <div className="flex items-center justify-between px-5 py-4 border-b border-cyan-500/15">
          <button
            type="button"
            onClick={() => setCurrentPage('landing')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-purple-600 text-slate-950 font-bold shadow-[0_0_20px_rgba(34,211,238,0.45)]">
              &gt;_
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-wider text-white">
                TERMINAL QUEST
              </div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                macOS + zsh 3D
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={toggleMute}
            title={muted ? 'Unmute audio' : 'Mute audio'}
            className="rounded-lg border border-slate-700/80 bg-slate-900/70 p-1.5 text-slate-300 hover:border-cyan-400/50 hover:text-cyan-300 transition"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>

        {/* Player Level Summary */}
        <div className="mx-3 mt-3 rounded-xl border border-cyan-500/20 bg-slate-900/60 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-cyan-300">
              Level {levelInfo.level}
            </span>
            <span className="font-mono text-slate-400">{xp} XP</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-500"
              style={{ width: `${levelInfo.percent}%` }}
            />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = currentPage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/40 shadow-[0_0_16px_rgba(34,211,238,0.18)]'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${
                      active ? 'text-cyan-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span className="rounded bg-purple-500/25 px-1.5 py-0.5 text-[10px] font-mono text-purple-200 border border-purple-400/30">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-cyan-500/15 px-4 py-3 text-[11px] text-slate-400 flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-emerald-400" />
          <span>Local persistence active</span>
        </div>
      </aside>

      {/* Mobile / Tablet Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-cyan-500/20 bg-[#050916]/95 backdrop-blur-xl px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCurrentPage('dashboard')}
            className="flex items-center gap-2"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 text-slate-950 font-bold text-xs">
              &gt;_
            </div>
            <span className="font-display text-sm font-bold text-white">
              TERMINAL QUEST
            </span>
          </button>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-cyan-950/70 border border-cyan-500/30 px-2 py-0.5 text-xs font-mono text-cyan-300">
              Lv.{levelInfo.level} · {xp} XP
            </span>
            <button
              type="button"
              onClick={toggleMute}
              className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300"
              aria-label="Toggle sound"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentPage(item.id)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50'
                    : 'bg-slate-900/70 text-slate-300 border border-slate-800'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </header>
    </>
  )
}
