import { useCallback, useState } from 'react'
import { Brain, Eye, RefreshCw, Sparkles } from 'lucide-react'
import { SHORTCUTS } from '../data/shortcuts'
import { useKeyboard } from '../hooks/useKeyboard'
import { useKeyMapping } from '../hooks/useKeyMapping'
import { useGameProgress } from '../hooks/useGameProgress'
import { useSettingsStore } from '../stores/settingsStore'
import { explainMismatch } from '../features/keyboard/shortcutValidator'
import { Keyboard3DCanvas } from '../components/Keyboard3D/Keyboard3DCanvas'
import { ShortcutBadge } from '../components/ShortcutDisplay/ShortcutBadge'
import { audioEngine } from '../utils/audioEngine'
import { NormalizedKeyEvent, ShortcutDefinition } from '../types'

const MEMORY_POOL = SHORTCUTS.filter((s) => s.kind !== 'shell-command')

function pickRandomShortcut(excludeId?: string): ShortcutDefinition {
  const pool = MEMORY_POOL.filter((s) => s.id !== excludeId)
  return pool[Math.floor(Math.random() * pool.length)]
}

export function MemoryPage() {
  const { platform, mappings } = useKeyMapping()
  const { bestMemoryStreak, recordAttempt, updateBestMemoryStreak } =
    useGameProgress()
  const muted = useSettingsStore((s) => s.muted)
  const masterVolume = useSettingsStore((s) => s.masterVolume)
  const sfxVolume = useSettingsStore((s) => s.sfxVolume)

  const [target, setTarget] = useState<ShortcutDefinition>(() => pickRandomShortcut())
  const [revealed, setRevealed] = useState(false)
  const [streak, setStreak] = useState(0)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info'
    text: string
  }>({
    type: 'info',
    text: 'Reproduce the shortcut from memory using your physical keyboard.',
  })
  const [errorCodes, setErrorCodes] = useState<Set<string>>(new Set())

  const nextQuestion = useCallback(() => {
    setTarget((prev) => pickRandomShortcut(prev.id))
    setRevealed(false)
    setFeedback({
      type: 'info',
      text: 'Press the matching shortcut combination.',
    })
  }, [])

  const handleShortcut = useCallback(
    (shortcut: ShortcutDefinition, event: NormalizedKeyEvent) => {
      if (shortcut.id === target.id) {
        const nextStreak = streak + 1
        setStreak(nextStreak)
        updateBestMemoryStreak(nextStreak)
        recordAttempt(target.id, true, 850, revealed ? 10 : 30)
        if (!muted) audioEngine.playSuccess(masterVolume * sfxVolume)
        setFeedback({
          type: 'success',
          text: `Correct! ${mappings[target.id]?.display ?? target.defaultCombo.display} (+${
            revealed ? 10 : 30
          } XP). Loading next prompt...`,
        })
        window.setTimeout(nextQuestion, 850)
      } else if (
        target.defaultCombo.steps.length === 2 &&
        shortcut.id === 'ctrl-space'
      ) {
        setFeedback({
          type: 'info',
          text: 'Selection mark set — now press the second shortcut!',
        })
      } else {
        setStreak(0)
        recordAttempt(target.id, false)
        if (!muted) audioEngine.playError(masterVolume * sfxVolume)
        const expectedCombo = mappings[target.id] ?? target.defaultCombo
        setFeedback({
          type: 'error',
          text: explainMismatch(event.chord, expectedCombo.steps[0], platform),
        })
        if (event.code) {
          setErrorCodes(new Set([event.code]))
          window.setTimeout(() => setErrorCodes(new Set()), 500)
        }
      }
    },
    [
      target,
      streak,
      revealed,
      updateBestMemoryStreak,
      recordAttempt,
      muted,
      masterVolume,
      sfxVolume,
      mappings,
      nextQuestion,
      platform,
    ],
  )

  const { pressedCodes, pendingPrefix } = useKeyboard({
    enabled: true,
    allowTyping: false,
    onShortcut: handleShortcut,
  })

  return (
    <div className="space-y-5 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
            Mode E · Keyboard Memory
          </h1>
          <p className="text-sm text-slate-400">
            Recall the exact shortcut combination purely from its terminal action.
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="rounded-xl border border-purple-400/35 bg-purple-950/40 px-3 py-2 text-purple-200">
            Streak: <strong>{streak}</strong> · Best: <strong>{bestMemoryStreak}</strong>
          </span>
          <button
            type="button"
            onClick={nextQuestion}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-slate-200 hover:border-cyan-400/40"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Skip
          </button>
        </div>
      </div>

      <div className="glass-panel-bright rounded-2xl p-6 md:p-8 text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-950/60 px-3 py-1 text-xs font-mono text-cyan-200">
          <Brain className="h-3.5 w-3.5" />
          <span>Level {target.level} Recall Challenge</span>
        </div>

        <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
          {target.action}
        </h2>
        <p className="text-sm text-slate-300 max-w-xl mx-auto">{target.description}</p>

        <div className="pt-1 flex justify-center">
          {revealed ? (
            <ShortcutBadge
              comboDisplay={mappings[target.id]?.display ?? target.defaultCombo.display}
              size="lg"
              variant="purple"
            />
          ) : (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-semibold text-slate-300 hover:border-cyan-400/40"
            >
              <Eye className="h-3.5 w-3.5" /> Reveal Answer Hint
            </button>
          )}
        </div>

        <div
          className={`text-xs font-mono pt-1 flex items-center justify-center gap-1.5 ${
            feedback.type === 'success'
              ? 'text-emerald-300'
              : feedback.type === 'error'
                ? 'text-rose-300'
                : 'text-cyan-200'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{feedback.text}</span>
          {pendingPrefix && (
            <span className="ml-2 rounded bg-purple-900/70 px-2 py-0.5 text-purple-200">
              Armed: {pendingPrefix}
            </span>
          )}
        </div>
      </div>

      <Keyboard3DCanvas
        platform={platform}
        pressedCodes={pressedCodes}
        errorCodes={errorCodes}
        showMonitor={false}
        heightClass="h-[290px]"
      />
    </div>
  )
}
