import {
  ArrowRight,
  BookOpen,
  Cpu,
  Flag,
  Keyboard,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react'
import { useGameStore } from '../stores/gameStore'
import { useSettingsStore } from '../stores/settingsStore'
import { Keyboard3DCanvas } from '../components/Keyboard3D/Keyboard3DCanvas'
import { useKeyboard } from '../hooks/useKeyboard'
import { ShortcutBadge } from '../components/ShortcutDisplay/ShortcutBadge'

export function LandingPage() {
  const setCurrentPage = useGameStore((s) => s.setCurrentPage)
  const xp = useGameStore((s) => s.xp)
  const completedMissions = useGameStore((s) => s.completedMissions)
  const platform = useSettingsStore((s) => s.platform)

  const { pressedCodes, lastEvent } = useKeyboard({
    enabled: true,
    allowTyping: false,
  })

  return (
    <div className="space-y-8 pb-10">
      {/* Hero Section */}
      <section className="glass-panel-bright relative overflow-hidden rounded-3xl p-6 md:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-950/60 px-3.5 py-1 text-xs font-mono text-cyan-200">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              <span>macOS Terminal · zsh Line Editor (ZLE) · 3D Mastery</span>
            </div>

            <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-white leading-tight">
              Master the Terminal{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-purple-400 bg-clip-text text-transparent">
                Without Touching the Mouse
              </span>
            </h1>

            <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-xl">
              An interactive 3D command center built to train real muscle memory for
              macOS Terminal and <code className="text-cyan-300">zsh</code>. Press real
              shortcuts on your physical keyboard to navigate lines, set ZLE selection
              marks, kill &amp; yank words, manage signals, and configure{' '}
              <code className="text-purple-300">bindkey</code>.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => setCurrentPage('training')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.45)] hover:brightness-110 transition"
              >
                <Cpu className="h-4 w-4" />
                <span>Launch 3D Command Rig</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage('dashboard')}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-cyan-100 hover:bg-slate-800 transition"
              >
                <span>Open Dashboard</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage('learn')}
                className="inline-flex items-center gap-2 rounded-xl border border-purple-400/35 bg-purple-950/40 px-4 py-3 text-sm font-semibold text-purple-200 hover:bg-purple-900/50 transition"
              >
                <BookOpen className="h-4 w-4" />
                <span>Curriculum</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-400 font-mono">
              <span>
                Progress:{' '}
                <strong className="text-cyan-300">
                  {completedMissions.length}/10 Missions
                </strong>
              </span>
              <span>·</span>
              <span>
                Total XP: <strong className="text-purple-300">{xp} XP</strong>
              </span>
              {lastEvent && (
                <>
                  <span>·</span>
                  <span className="text-emerald-300">
                    Live key: {lastEvent.displayLabel}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <Keyboard3DCanvas
              platform={platform}
              pressedCodes={pressedCodes}
              highlightedCodes={new Set(['ControlLeft', 'Space', 'AltLeft', 'KeyB'])}
              floatingCommandText="Ctrl + Space  →  Option + B"
              progressPercent={Math.round((completedMissions.length / 10) * 100)}
              terminalLinePreview="mac@quest ~ % hello world testing [terminal]"
              heightClass="h-[290px] md:h-[340px]"
            />
            <p className="mt-2 text-center text-xs text-slate-400">
              Try pressing any key on your physical keyboard right now — the 3D rig
              responds in real time.
            </p>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            icon: Keyboard,
            title: 'Real Keyboard Detection',
            desc: 'Tracks physical key codes & macOS Option/Ctrl/Cmd modifiers reliably without deprecated APIs.',
            action: () => setCurrentPage('tester'),
            cta: 'Test Your Keyboard',
          },
          {
            icon: Terminal,
            title: 'Authentic ZLE Simulation',
            desc: 'Simulates Ctrl+Space selection marks, kill rings, reverse search, tty signals, and bindkey.',
            action: () => setCurrentPage('practice'),
            cta: 'Open Practice Arena',
          },
          {
            icon: Flag,
            title: '10 Progressive Missions',
            desc: 'Structured levels from Ctrl+A/E line jumps to Vi/Emacs keymaps and ~/.zshrc reloads.',
            action: () => setCurrentPage('missions'),
            cta: 'Browse Missions',
          },
          {
            icon: Zap,
            title: 'Time Attack & Memory',
            desc: 'Sharpen recall speed with timed gauntlets, streak multipliers, and blind shortcut drills.',
            action: () => setCurrentPage('time-attack'),
            cta: 'Start Time Attack',
          },
        ].map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.title}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-cyan-400/40 transition"
            >
              <div className="space-y-2.5">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-display text-lg font-semibold text-white">
                  {card.title}
                </h2>
                <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={card.action}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
              >
                <span>{card.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )
        })}
      </section>

      {/* Featured macOS Accuracy Note */}
      <section className="glass-panel rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="rounded-xl bg-purple-500/15 border border-purple-400/30 p-2.5 text-purple-300 shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              macOS Terminal Tip: Enable Option as Meta Key
            </h3>
            <p className="mt-1 text-xs md:text-sm text-slate-300">
              In Apple Terminal → Settings → Profiles → Keyboard, check{' '}
              <strong>&ldquo;Use Option as Meta key&rdquo;</strong> so{' '}
              <ShortcutBadge comboDisplay="Option + B" size="sm" /> and{' '}
              <ShortcutBadge comboDisplay="Option + F" size="sm" /> jump words in zsh
              instead of inserting special characters.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCurrentPage('key-mapping')}
          className="shrink-0 rounded-xl border border-purple-400/40 bg-purple-500/15 px-4 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25 transition"
        >
          Customize Key Mappings
        </button>
      </section>
    </div>
  )
}
