import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Info,
  Sparkles,
} from 'lucide-react'
import {
  CATEGORY_META,
  SHORTCUTS,
  ZSH_CONCEPTS,
} from '../data/shortcuts'
import { ShortcutCategory, ShortcutDefinition } from '../types'
import { useKeyboard } from '../hooks/useKeyboard'
import { useKeyMapping } from '../hooks/useKeyMapping'
import { useGameProgress } from '../hooks/useGameProgress'
import { useSettingsStore } from '../stores/settingsStore'
import { chordToPhysicalCodes } from '../features/keyboard/keyNormalizer'
import {
  applyTerminalKeyInput,
  applyTerminalShortcut,
  createInitialTerminalState,
} from '../features/terminal/terminalEngine'
import { Keyboard3DCanvas } from '../components/Keyboard3D/Keyboard3DCanvas'
import { VirtualTerminal } from '../components/Terminal3D/VirtualTerminal'
import { ShortcutBadge } from '../components/ShortcutDisplay/ShortcutBadge'
import { audioEngine } from '../utils/audioEngine'

const CATEGORIES: Array<{ id: ShortcutCategory; short: string }> = [
  { id: 'navigation', short: 'Lv1 · Navigation' },
  { id: 'selection', short: 'Lv2 · Selection' },
  { id: 'deletion', short: 'Lv3 · Deletion' },
  { id: 'editing', short: 'Lv4 · Editing' },
  { id: 'process', short: 'Lv5 · Process' },
  { id: 'zsh', short: 'Lv6 · zsh & bindkey' },
]

function createLearnSandbox(shortcut: ShortcutDefinition) {
  if (shortcut.category === 'selection') {
    return createInitialTerminalState({
      input: 'hello world testing terminal',
      cursor: 28,
    })
  }
  if (shortcut.id === 'ctrl-t') {
    return createInitialTerminalState({ input: 'gti status', cursor: 3 })
  }
  if (shortcut.id === 'ctrl-y') {
    return createInitialTerminalState({
      input: 'git commit -m ',
      cursor: 14,
      killRing: '"feat: 3d rig"',
    })
  }
  if (shortcut.id === 'ctrl-d-eof') {
    return createInitialTerminalState({ input: '', cursor: 0 })
  }
  if (shortcut.id === 'ctrl-s' || shortcut.id === 'ctrl-q') {
    return createInitialTerminalState({
      input: '',
      cursor: 0,
      process: {
        status: shortcut.id === 'ctrl-q' ? 'paused-output' : 'running',
        processName: 'tail -f /var/log/system.log',
        statusMessage:
          shortcut.id === 'ctrl-q'
            ? 'Paused via XOFF (^S)'
            : 'Streaming log output...',
      },
    })
  }
  if (shortcut.category === 'process') {
    return createInitialTerminalState({
      input: '',
      cursor: 0,
      process: {
        status: 'running',
        processName: 'npm run dev',
        statusMessage: 'Local dev server listening...',
      },
    })
  }
  if (shortcut.kind === 'shell-command') {
    return createInitialTerminalState({ input: '', cursor: 0 })
  }
  return createInitialTerminalState({
    input: 'docker run --rm -it alpine zsh',
    cursor: 16,
  })
}

export function LearnPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<ShortcutCategory>('navigation')
  const categoryShortcuts = useMemo(
    () => SHORTCUTS.filter((s) => s.category === selectedCategory),
    [selectedCategory],
  )
  const [activeIndex, setActiveIndex] = useState(0)
  const activeShortcut = categoryShortcuts[activeIndex] ?? categoryShortcuts[0]

  const { platform, mappings } = useKeyMapping()
  const { learnedShortcuts, markShortcutLearned, recordAttempt } =
    useGameProgress(true)
  const capturePaused = useSettingsStore((s) => s.capturePaused)
  const setCapturePaused = useSettingsStore((s) => s.setCapturePaused)
  const muted = useSettingsStore((s) => s.muted)
  const masterVolume = useSettingsStore((s) => s.masterVolume)
  const sfxVolume = useSettingsStore((s) => s.sfxVolume)

  const [focused, setFocused] = useState(true)
  const [terminalState, setTerminalState] = useState(() =>
    createLearnSandbox(activeShortcut),
  )
  const [exercisePassed, setExercisePassed] = useState(false)
  const [demoStepIdx, setDemoStepIdx] = useState(0)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info'
    message: string
  } | null>(null)

  useEffect(() => {
    setActiveIndex(0)
  }, [selectedCategory])

  useEffect(() => {
    setTerminalState(createLearnSandbox(activeShortcut))
    setExercisePassed(learnedShortcuts.includes(activeShortcut.id))
    setDemoStepIdx(0)
    setFeedback({
      type: 'info',
      message:
        activeShortcut.kind === 'shell-command'
          ? `Type \`${activeShortcut.zshCommandText}\` and press Enter to complete this lesson.`
          : `Practice ${mappings[activeShortcut.id]?.display ?? activeShortcut.defaultCombo.display} on your keyboard to unlock Next.`,
    })
  }, [activeShortcut, learnedShortcuts, mappings])

  // Animate multi-step 3D demonstration keys
  useEffect(() => {
    const combo = mappings[activeShortcut.id] ?? activeShortcut.defaultCombo
    if (combo.steps.length <= 1) return
    const timer = window.setInterval(() => {
      setDemoStepIdx((i) => (i + 1) % combo.steps.length)
    }, 1300)
    return () => window.clearInterval(timer)
  }, [activeShortcut, mappings])

  const demoHighlightedCodes = useMemo(() => {
    const combo = mappings[activeShortcut.id] ?? activeShortcut.defaultCombo
    const step = combo.steps[demoStepIdx % combo.steps.length]
    if (!step) return new Set<string>()
    return new Set(chordToPhysicalCodes(step))
  }, [activeShortcut, mappings, demoStepIdx])

  const completeLesson = useCallback(() => {
    setExercisePassed(true)
    markShortcutLearned(activeShortcut.id, activeShortcut.xpReward)
    recordAttempt(activeShortcut.id, true, 800, 15)
    if (!muted) audioEngine.playSuccess(masterVolume * sfxVolume)
    setFeedback({
      type: 'success',
      message: `Verified! "${activeShortcut.name}" mastered (+${activeShortcut.xpReward} XP).`,
    })
  }, [
    activeShortcut,
    markShortcutLearned,
    recordAttempt,
    muted,
    masterVolume,
    sfxVolume,
  ])

  const handleShortcut = useCallback(
    (shortcut: ShortcutDefinition) => {
      const next = applyTerminalShortcut(terminalState, shortcut.id)
      setTerminalState(next)

      if (activeShortcut.kind === 'shell-command') return

      if (shortcut.id === activeShortcut.id) {
        completeLesson()
      } else if (
        activeShortcut.id === 'select-word-back' &&
        shortcut.id === 'ctrl-space'
      ) {
        setFeedback({
          type: 'info',
          message: 'Mark set! Now press Option + B to extend selection backward.',
        })
      } else if (
        activeShortcut.id === 'select-word-forward' &&
        shortcut.id === 'ctrl-space'
      ) {
        setFeedback({
          type: 'info',
          message: 'Mark set! Now press Option + F to extend selection forward.',
        })
      } else if (
        (activeShortcut.id === 'select-to-start' ||
          activeShortcut.id === 'select-to-end') &&
        shortcut.id === 'ctrl-space'
      ) {
        setFeedback({
          type: 'info',
          message: 'Mark set! Now press Ctrl + A or Ctrl + E to extend selection.',
        })
      } else {
        recordAttempt(activeShortcut.id, false)
        if (!muted) audioEngine.playError(masterVolume * sfxVolume)
        setFeedback({
          type: 'error',
          message: `You triggered ${shortcut.name}. Try ${mappings[activeShortcut.id]?.display ?? activeShortcut.defaultCombo.display}.`,
        })
      }
    },
    [
      terminalState,
      activeShortcut,
      completeLesson,
      recordAttempt,
      muted,
      masterVolume,
      sfxVolume,
      mappings,
    ],
  )

  const handleTextKey = useCallback(
    (key: string) => {
      const next = applyTerminalKeyInput(terminalState, key)
      setTerminalState(next)
      if (
        key === 'Enter' &&
        activeShortcut.kind === 'shell-command' &&
        next.lastActionId === `cmd:${activeShortcut.zshCommandText}`
      ) {
        completeLesson()
      }
    },
    [terminalState, activeShortcut, completeLesson],
  )

  const { pressedCodes, pendingPrefix } = useKeyboard({
    enabled: focused,
    terminalState,
    allowTyping: true,
    onShortcut: handleShortcut,
    onTextKey: handleTextKey,
  })

  const currentComboDisplay =
    mappings[activeShortcut.id]?.display ?? activeShortcut.defaultCombo.display

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
          Learning Library · Guided Mode
        </h1>
        <p className="text-sm text-slate-400">
          Master one shortcut at a time with live 3D key demonstrations and interactive
          zsh exercises.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              selectedCategory === cat.id
                ? 'bg-cyan-400 text-slate-950 shadow-[0_0_16px_rgba(34,211,238,0.4)]'
                : 'border border-slate-700 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40'
            }`}
          >
            {cat.short}
          </button>
        ))}
      </div>

      {/* Guided Lesson Card + 3D Demo */}
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="xl:col-span-5 glass-panel-bright rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                {CATEGORY_META[selectedCategory].label} · {activeIndex + 1}/
                {categoryShortcuts.length}
              </span>
              {exercisePassed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mastered
                </span>
              )}
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-white">
                {activeShortcut.name}
              </h2>
              <p className="text-xs text-purple-300 font-medium mt-0.5">
                {activeShortcut.action}
              </p>
            </div>

            <div className="rounded-xl border border-cyan-500/25 bg-slate-950/70 p-3 flex items-center justify-between">
              <span className="text-xs text-slate-400">Shortcut / Command</span>
              <ShortcutBadge comboDisplay={currentComboDisplay} size="lg" />
            </div>

            <div className="space-y-2 text-xs md:text-sm text-slate-300">
              <p>{activeShortcut.description}</p>
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="text-[11px] font-mono uppercase text-cyan-400 mb-1">
                  Real-World Example
                </div>
                <p className="text-xs text-slate-300">{activeShortcut.example}</p>
              </div>
              <div className="rounded-xl border border-purple-500/25 bg-purple-950/25 p-3 flex items-start gap-2">
                <Info className="h-4 w-4 text-purple-300 shrink-0 mt-0.5" />
                <p className="text-xs text-purple-100">{activeShortcut.caveat}</p>
              </div>
              {activeShortcut.viEquivalent && (
                <div className="text-xs font-mono text-slate-400">
                  Vi keymap equivalent:{' '}
                  <span className="text-amber-300">{activeShortcut.viEquivalent}</span>
                </div>
              )}
            </div>
          </div>

          {/* Step navigation (Requires completion to advance forward) */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 disabled:opacity-40 hover:border-cyan-400/40"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Previous
            </button>
            <button
              type="button"
              disabled={!exercisePassed || activeIndex >= categoryShortcuts.length - 1}
              onClick={() =>
                setActiveIndex((i) => Math.min(categoryShortcuts.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-40 hover:bg-cyan-300 transition"
            >
              <span>{exercisePassed ? 'Next Shortcut' : 'Complete Exercise First'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="xl:col-span-7 space-y-4">
          <VirtualTerminal
            state={terminalState}
            focused={focused}
            onFocusToggle={() => setFocused((f) => !f)}
            capturePaused={capturePaused}
            onTogglePauseCapture={() => setCapturePaused(!capturePaused)}
            pendingSequencePrefix={pendingPrefix}
            feedback={feedback}
          />
          <Keyboard3DCanvas
            platform={platform}
            pressedCodes={pressedCodes}
            highlightedCodes={demoHighlightedCodes}
            floatingCommandText={currentComboDisplay}
            progressPercent={Math.round(
              (learnedShortcuts.length / SHORTCUTS.length) * 100,
            )}
            terminalLinePreview={`${terminalState.prompt}${terminalState.input}`}
            heightClass="h-[290px]"
          />
        </div>
      </div>

      {/* Category Shortcut Reference Table */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-cyan-400" />
          <h3 className="font-display text-lg font-bold text-white">
            Category Reference ({CATEGORY_META[selectedCategory].label})
          </h3>
        </div>
        <div className="grid gap-2.5 md:grid-cols-2">
          {categoryShortcuts.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                idx === activeIndex
                  ? 'border-cyan-400/60 bg-cyan-950/35'
                  : 'border-slate-800 bg-slate-950/50 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <span>{s.name}</span>
                  {learnedShortcuts.includes(s.id) && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                </div>
                <div className="text-xs text-slate-400">{s.action}</div>
              </div>
              <ShortcutBadge
                comboDisplay={mappings[s.id]?.display ?? s.defaultCombo.display}
                size="sm"
              />
            </button>
          ))}
        </div>
      </div>

      {/* ZLE, bindkey & Terminal Architecture Concepts */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-purple-400" />
          <h3 className="font-display text-lg font-bold text-white">
            How macOS Terminal, zsh, ZLE, and bindkey Work Together
          </h3>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {ZSH_CONCEPTS.map((c) => (
            <div
              key={c.title}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-1.5"
            >
              <div className="text-sm font-semibold text-cyan-200">{c.title}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{c.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
