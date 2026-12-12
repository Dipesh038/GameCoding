import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Flame, Play, RotateCcw, Timer, Trophy } from 'lucide-react'
import { SHORTCUTS } from '../data/shortcuts'
import { useKeyboard } from '../hooks/useKeyboard'
import { useKeyMapping } from '../hooks/useKeyMapping'
import { useGameProgress } from '../hooks/useGameProgress'
import { useSettingsStore } from '../stores/settingsStore'
import { chordToPhysicalCodes } from '../features/keyboard/keyNormalizer'
import { explainMismatch } from '../features/keyboard/shortcutValidator'
import { Keyboard3DCanvas } from '../components/Keyboard3D/Keyboard3DCanvas'
import { ShortcutBadge } from '../components/ShortcutDisplay/ShortcutBadge'
import { audioEngine } from '../utils/audioEngine'
import { NormalizedKeyEvent, ShortcutDefinition } from '../types'

const CHALLENGE_POOL = SHORTCUTS.filter((s) => s.kind !== 'shell-command')

function pickNextPrompt(excludeId?: string): ShortcutDefinition {
  const candidates = CHALLENGE_POOL.filter((s) => s.id !== excludeId)
  return candidates[Math.floor(Math.random() * candidates.length)]
}

export function TimeAttackPage() {
  const { platform, mappings } = useKeyMapping()
  const {
    bestTimeAttackScore,
    recordAttempt,
    updateBestTimeAttackScore,
  } = useGameProgress()
  const muted = useSettingsStore((s) => s.muted)
  const masterVolume = useSettingsStore((s) => s.masterVolume)
  const sfxVolume = useSettingsStore((s) => s.sfxVolume)

  const [status, setStatus] = useState<'ready' | 'running' | 'finished'>('ready')
  const [timeLeft, setTimeLeft] = useState(60)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [hits, setHits] = useState(0)
  const [misses, setMisses] = useState(0)
  const [target, setTarget] = useState<ShortcutDefinition>(() => pickNextPrompt())
  const [feedback, setFeedback] = useState<string>('Press Start to begin the 60s gauntlet!')
  const [errorCodes, setErrorCodes] = useState<Set<string>>(new Set())
  const promptTimestampRef = useRef<number>(Date.now())

  useEffect(() => {
    if (status !== 'running') return
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStatus('finished')
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [status])

  useEffect(() => {
    if (status === 'finished') {
      updateBestTimeAttackScore(score)
    }
  }, [status, score, updateBestTimeAttackScore])

  const startRun = () => {
    setStatus('running')
    setTimeLeft(60)
    setScore(0)
    setStreak(0)
    setHits(0)
    setMisses(0)
    const first = pickNextPrompt()
    setTarget(first)
    promptTimestampRef.current = Date.now()
    setFeedback('GO! Execute each shortcut as fast as possible.')
  }

  const handleShortcut = useCallback(
    (shortcut: ShortcutDefinition, event: NormalizedKeyEvent) => {
      if (status !== 'running') return

      if (shortcut.id === target.id) {
        const elapsed = Date.now() - promptTimestampRef.current
        const nextStreak = streak + 1
        const multiplier = Math.min(4, 1 + Math.floor(nextStreak / 3))
        const pts = 50 * multiplier

        setScore((s) => s + pts)
        setStreak(nextStreak)
        setHits((h) => h + 1)
        recordAttempt(target.id, true, elapsed, 20)
        if (!muted) audioEngine.playSuccess(masterVolume * sfxVolume)

        setFeedback(`+${pts} pts (${multiplier}x streak)!`)
        setTarget(pickNextPrompt(target.id))
        promptTimestampRef.current = Date.now()
        setErrorCodes(new Set())
      } else if (
        target.defaultCombo.steps.length === 2 &&
        shortcut.id === 'ctrl-space'
      ) {
        setFeedback('Mark set! Complete the second key of the sequence...')
      } else {
        setStreak(0)
        setMisses((m) => m + 1)
        recordAttempt(target.id, false)
        if (!muted) audioEngine.playError(masterVolume * sfxVolume)
        const expectedCombo = mappings[target.id] ?? target.defaultCombo
        setFeedback(explainMismatch(event.chord, expectedCombo.steps[0], platform))
        if (event.code) {
          setErrorCodes(new Set([event.code]))
          window.setTimeout(() => setErrorCodes(new Set()), 450)
        }
      }
    },
    [
      status,
      target,
      streak,
      recordAttempt,
      muted,
      masterVolume,
      sfxVolume,
      mappings,
      platform,
    ],
  )

  const { pressedCodes, pendingPrefix } = useKeyboard({
    enabled: status === 'running',
    allowTyping: false,
    onShortcut: handleShortcut,
  })

  const highlightedCodes = useMemo(() => {
    if (status !== 'running') return new Set<string>()
    const combo = mappings[target.id] ?? target.defaultCombo
    const step = pendingPrefix && combo.steps[1] ? combo.steps[1] : combo.steps[0]
    return new Set(chordToPhysicalCodes(step))
  }, [status, target, mappings, pendingPrefix])

  const accuracy =
    hits + misses === 0 ? 100 : Math.round((hits / (hits + misses)) * 100)

  return (
    <div className="space-y-5 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
            Mode C · Time Attack
          </h1>
          <p className="text-sm text-slate-400">
            60-second high-velocity shortcut sprint with streak multipliers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-amber-400/35 bg-amber-950/40 px-3.5 py-2 text-xs font-mono text-amber-200 flex items-center gap-1.5">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>Best: {bestTimeAttackScore}</span>
          </div>
          <button
            type="button"
            onClick={startRun}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-500 px-4 py-2 text-sm font-bold text-slate-950 hover:brightness-110 transition"
          >
            {status === 'running' ? (
              <>
                <RotateCcw className="h-4 w-4" /> Restart Run
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> Start 60s Sprint
              </>
            )}
          </button>
        </div>
      </div>

      {/* HUD Strip */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase text-slate-400 flex items-center gap-1">
            <Timer className="h-3.5 w-3.5 text-cyan-400" /> Time Remaining
          </div>
          <div
            className={`mt-1 font-display text-2xl font-bold ${
              timeLeft <= 10 && status === 'running' ? 'text-rose-400' : 'text-white'
            }`}
          >
            {timeLeft}s
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase text-slate-400">Score</div>
          <div className="mt-1 font-display text-2xl font-bold text-cyan-300">
            {score}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase text-slate-400 flex items-center gap-1">
            <Flame className="h-3.5 w-3.5 text-amber-400" /> Streak
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-amber-300">
            {streak}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase text-slate-400">Accuracy</div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-300">
            {accuracy}%
          </div>
        </div>
      </div>

      {/* Active Challenge Prompt */}
      <div className="glass-panel-bright rounded-2xl p-6 text-center space-y-3">
        {status === 'finished' ? (
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-300">
              Time Attack Complete
            </div>
            <div className="font-display text-3xl font-bold text-white">
              Final Score: {score}
            </div>
            <p className="text-sm text-slate-300">
              {hits} completed · {misses} misses · {accuracy}% accuracy
            </p>
          </div>
        ) : (
          <>
            <div className="text-xs font-mono uppercase tracking-wider text-purple-300">
              Execute Shortcut
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
              {target.action}
            </h2>
            <div className="flex justify-center">
              <ShortcutBadge
                comboDisplay={mappings[target.id]?.display ?? target.defaultCombo.display}
                size="lg"
              />
            </div>
            <p className="text-xs font-mono text-cyan-200 pt-1">{feedback}</p>
          </>
        )}
      </div>

      <Keyboard3DCanvas
        platform={platform}
        pressedCodes={pressedCodes}
        highlightedCodes={highlightedCodes}
        errorCodes={errorCodes}
        floatingCommandText={
          status === 'running'
            ? (mappings[target.id]?.display ?? target.defaultCombo.display)
            : 'TIME ATTACK'
        }
        progressPercent={Math.round((timeLeft / 60) * 100)}
        showMonitor={false}
        heightClass="h-[290px]"
      />
    </div>
  )
}
