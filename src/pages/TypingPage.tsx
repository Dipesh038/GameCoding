import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Eye,
  EyeOff,
  Gauge,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react'
import {
  TypingModeType,
  TypingPackId,
  calculateTypingMetrics,
  generateTypingWords,
} from '../features/typing/typingEngine'
import { useKeyboard } from '../hooks/useKeyboard'
import { useGameStore } from '../stores/gameStore'
import { useSettingsStore } from '../stores/settingsStore'
import { Keyboard3DCanvas } from '../components/Keyboard3D/Keyboard3DCanvas'
import { audioEngine } from '../utils/audioEngine'
import { NormalizedKeyEvent } from '../types'

interface ModePreset {
  id: string
  label: string
  type: TypingModeType
  value: number
}

const MODE_PRESETS: ModePreset[] = [
  { id: 'time-15', label: '15s', type: 'time', value: 15 },
  { id: 'time-30', label: '30s', type: 'time', value: 30 },
  { id: 'time-60', label: '60s', type: 'time', value: 60 },
  { id: 'words-25', label: '25 words', type: 'words', value: 25 },
  { id: 'words-50', label: '50 words', type: 'words', value: 50 },
]

export function TypingPage() {
  const bestTypingWpm = useGameStore((s) => s.bestTypingWpm)
  const recordTypingRun = useGameStore((s) => s.recordTypingRun)
  const platform = useSettingsStore((s) => s.platform)
  const muted = useSettingsStore((s) => s.muted)
  const masterVolume = useSettingsStore((s) => s.masterVolume)
  const sfxVolume = useSettingsStore((s) => s.sfxVolume)

  const [pack, setPack] = useState<TypingPackId>('words')
  const [preset, setPreset] = useState<ModePreset>(MODE_PRESETS[1]) // 30s default
  const [showKeyboardRig, setShowKeyboardRig] = useState(true)
  const [focused, setFocused] = useState(true)

  const [targetWords, setTargetWords] = useState<string[]>(() =>
    generateTypingWords('words', 60),
  )
  const [typedWords, setTypedWords] = useState<string[]>([''])
  const [currentWordIdx, setCurrentWordIdx] = useState(0)
  const [status, setStatus] = useState<'idle' | 'running' | 'finished'>('idle')
  const [timeLeft, setTimeLeft] = useState(30)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [totalKeystrokes, setTotalKeystrokes] = useState(0)
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0)
  const [xpAwarded, setXpAwarded] = useState(0)
  const [isNewBest, setIsNewBest] = useState(false)

  const startTimeRef = useRef<number | null>(null)
  const finishedOnceRef = useRef(false)

  const resetTest = useCallback(
    (nextPack = pack, nextPreset = preset) => {
      const initialCount =
        nextPack === 'quotes'
          ? 40
          : nextPreset.type === 'words'
            ? nextPreset.value
            : 65
      setTargetWords(generateTypingWords(nextPack, initialCount))
      setTypedWords([''])
      setCurrentWordIdx(0)
      setStatus('idle')
      setTimeLeft(nextPreset.type === 'time' ? nextPreset.value : 0)
      setElapsedMs(0)
      setTotalKeystrokes(0)
      setCorrectKeystrokes(0)
      setXpAwarded(0)
      setIsNewBest(false)
      startTimeRef.current = null
      finishedOnceRef.current = false
    },
    [pack, preset],
  )

  const selectPack = (nextPack: TypingPackId) => {
    setPack(nextPack)
    resetTest(nextPack, preset)
  }

  const selectPreset = (nextPreset: ModePreset) => {
    setPreset(nextPreset)
    resetTest(pack, nextPreset)
  }

  // Live timer tick while typing
  useEffect(() => {
    if (status !== 'running') return
    const interval = window.setInterval(() => {
      if (!startTimeRef.current) return
      const nowElapsed = Date.now() - startTimeRef.current
      setElapsedMs(nowElapsed)

      if (preset.type === 'time') {
        const remaining = Math.max(
          0,
          preset.value - Math.floor(nowElapsed / 1000),
        )
        setTimeLeft(remaining)
        if (nowElapsed >= preset.value * 1000) {
          setStatus('finished')
        }
      }
    }, 150)

    return () => window.clearInterval(interval)
  }, [status, preset])

  const metrics = useMemo(
    () =>
      calculateTypingMetrics(
        targetWords,
        typedWords,
        currentWordIdx,
        elapsedMs,
        totalKeystrokes,
        correctKeystrokes,
      ),
    [
      targetWords,
      typedWords,
      currentWordIdx,
      elapsedMs,
      totalKeystrokes,
      correctKeystrokes,
    ],
  )

  // Award XP & record personal best once when a test finishes
  useEffect(() => {
    if (status !== 'finished' || finishedOnceRef.current) return
    finishedOnceRef.current = true
    const finalElapsed = startTimeRef.current
      ? Math.max(500, Date.now() - startTimeRef.current)
      : elapsedMs
    setElapsedMs(finalElapsed)

    const finalMetrics = calculateTypingMetrics(
      targetWords,
      typedWords,
      currentWordIdx,
      finalElapsed,
      totalKeystrokes,
      correctKeystrokes,
    )
    const earned = Math.max(
      15,
      Math.round((finalMetrics.wpm * finalMetrics.accuracy) / 100) + 20,
    )
    setXpAwarded(earned)
    setIsNewBest(finalMetrics.wpm > bestTypingWpm && finalMetrics.wpm > 0)
    recordTypingRun(finalMetrics.wpm, earned)
    if (!muted) {
      audioEngine.playMissionComplete(masterVolume * sfxVolume)
    }
  }, [
    status,
    elapsedMs,
    targetWords,
    typedWords,
    currentWordIdx,
    totalKeystrokes,
    correctKeystrokes,
    bestTypingWpm,
    recordTypingRun,
    muted,
    masterVolume,
    sfxVolume,
  ])

  const handleKeyInput = useCallback(
    (key: string, event: NormalizedKeyEvent) => {
      if (key === 'Tab') {
        resetTest()
        return
      }
      if (status === 'finished') {
        if (key === 'Enter') resetTest()
        return
      }

      // Start clock on very first real character
      const ensureStarted = () => {
        if (status === 'idle') {
          startTimeRef.current = Date.now()
          setStatus('running')
        }
      }

      if (key === 'Backspace') {
        if (status === 'idle') return
        setTypedWords((prev) => {
          const next = [...prev]
          const curr = next[currentWordIdx] ?? ''
          if (curr.length > 0) {
            next[currentWordIdx] = curr.slice(0, -1)
            return next
          }
          // Jump back to previous word if it was typed incorrectly or incomplete
          if (currentWordIdx > 0) {
            const prevIdx = currentWordIdx - 1
            if (next[prevIdx] !== targetWords[prevIdx]) {
              setCurrentWordIdx(prevIdx)
            }
          }
          return next
        })
        return
      }

      if (key === 'Space') {
        if (status === 'idle') return
        const currentTyped = typedWords[currentWordIdx] ?? ''
        if (currentTyped.length === 0) return

        const targetWord = targetWords[currentWordIdx] ?? ''
        const wordCorrect = currentTyped === targetWord
        setTotalKeystrokes((n) => n + 1)
        if (wordCorrect) setCorrectKeystrokes((n) => n + 1)

        const nextIdx = currentWordIdx + 1
        // Finish immediately if word-count or quote test is completed
        if (
          (preset.type === 'words' || pack === 'quotes') &&
          nextIdx >= targetWords.length
        ) {
          setCurrentWordIdx(nextIdx)
          setStatus('finished')
          return
        }

        // In timed mode, append more words seamlessly if nearing end
        if (preset.type === 'time' && nextIdx > targetWords.length - 18) {
          setTargetWords((prev) => [...prev, ...generateTypingWords(pack, 35)])
        }

        setTypedWords((prev) => {
          const next = [...prev]
          while (next.length <= nextIdx) next.push('')
          return next
        })
        setCurrentWordIdx(nextIdx)
        return
      }

      // Ignore non-printable keys
      if (key.length !== 1 || event.modifiers.ctrl || event.modifiers.meta || event.modifiers.alt) {
        return
      }

      ensureStarted()

      const targetWord = targetWords[currentWordIdx] ?? ''
      const currentTyped = typedWords[currentWordIdx] ?? ''
      // Cap extra characters per word to keep UI clean (Monkeytype style)
      if (currentTyped.length >= targetWord.length + 10) return

      const expectedChar = targetWord[currentTyped.length]
      const isCharCorrect = expectedChar === key
      setTotalKeystrokes((n) => n + 1)
      if (isCharCorrect) {
        setCorrectKeystrokes((n) => n + 1)
      }

      const updatedWord = currentTyped + key
      setTypedWords((prev) => {
        const next = [...prev]
        next[currentWordIdx] = updatedWord
        return next
      })

      // Auto-finish on exact last letter of the final word in word-count/quote mode
      if (
        (preset.type === 'words' || pack === 'quotes') &&
        currentWordIdx === targetWords.length - 1 &&
        updatedWord === targetWord
      ) {
        setStatus('finished')
      }
    },
    [
      status,
      currentWordIdx,
      typedWords,
      targetWords,
      preset.type,
      pack,
      resetTest,
    ],
  )

  const { pressedCodes } = useKeyboard({
    enabled: focused,
    allowTyping: true,
    onTextKey: handleKeyInput,
    onShortcut: (shortcut) => {
      if (status === 'running' && shortcut.id === 'ctrl-w') {
        setTypedWords((prev) => {
          const next = [...prev]
          next[currentWordIdx] = ''
          return next
        })
      }
    },
  })

  // Keep visible window around the active word (~36 words window) so long tests scroll cleanly
  const windowStart = Math.max(0, currentWordIdx - (currentWordIdx % 18) - 18)
  const visibleWords = targetWords.slice(windowStart, windowStart + 45)

  return (
    <div className="space-y-5 pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
            Monkeytype-Inspired Speed Arena
          </div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
            Speed Typing · WPM &amp; Accuracy
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-amber-400/35 bg-amber-950/40 px-3.5 py-2 text-xs font-mono text-amber-200 flex items-center gap-1.5">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span>Best: {bestTypingWpm} WPM</span>
          </div>
          <button
            type="button"
            onClick={() => setShowKeyboardRig((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40"
          >
            {showKeyboardRig ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            <span>{showKeyboardRig ? 'Hide 3D Rig' : 'Show 3D Rig'}</span>
          </button>
          <button
            type="button"
            onClick={() => resetTest()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>New Test (Tab)</span>
          </button>
        </div>
      </div>

      {/* Mode & Pack Bar (Monkeytype style) */}
      <div className="glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['words', 'Common Words'],
              ['zsh', 'zsh & CLI'],
              ['quotes', 'Terminal Quotes'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => selectPack(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                pack === id
                  ? 'bg-cyan-400 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800/80'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {pack !== 'quotes' &&
            MODE_PRESETS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => selectPreset(m)}
                className={`rounded-lg px-2.5 py-1.5 font-mono text-xs font-semibold transition ${
                  preset.id === m.id
                    ? 'bg-purple-500/30 border border-purple-400/60 text-purple-200'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                {m.label}
              </button>
            ))}
        </div>
      </div>

      {/* Live Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            {preset.type === 'time' && pack !== 'quotes' ? 'Time Left' : 'Words'}
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-cyan-300">
            {preset.type === 'time' && pack !== 'quotes'
              ? `${timeLeft}s`
              : `${Math.min(currentWordIdx, targetWords.length)}/${targetWords.length}`}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Gauge className="h-3.5 w-3.5 text-cyan-400" /> WPM
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-white">
            {status === 'idle' ? 0 : metrics.wpm}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Accuracy
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-300">
            {metrics.accuracy}%
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Raw WPM
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-purple-300">
            {status === 'idle' ? 0 : metrics.rawWpm}
          </div>
        </div>
      </div>

      {/* Typing Canvas or Finished Results */}
      {status === 'finished' ? (
        <div className="glass-panel-bright rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-emerald-300">
                <Sparkles className="h-4 w-4" />
                <span>Test Complete · +{xpAwarded} XP</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-white">
                {isNewBest ? 'New Personal Best!' : 'Run Summary'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => resetTest()}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-300 transition"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Play Again</span>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-cyan-500/30 bg-slate-950/70 p-4">
              <div className="text-xs uppercase text-slate-400">Net WPM</div>
              <div className="mt-1 font-display text-4xl font-bold text-cyan-300">
                {metrics.wpm}
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-500/30 bg-slate-950/70 p-4">
              <div className="text-xs uppercase text-slate-400">Accuracy</div>
              <div className="mt-1 font-display text-4xl font-bold text-emerald-300">
                {metrics.accuracy}%
              </div>
            </div>
            <div className="rounded-2xl border border-purple-500/30 bg-slate-950/70 p-4">
              <div className="text-xs uppercase text-slate-400">Raw WPM</div>
              <div className="mt-1 font-display text-4xl font-bold text-purple-300">
                {metrics.rawWpm}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4">
              <div className="text-xs uppercase text-slate-400">
                Characters (ok/err/extra)
              </div>
              <div className="mt-2 font-mono text-xl font-bold text-white">
                <span className="text-emerald-300">{metrics.correctChars}</span>/
                <span className="text-rose-400">{metrics.incorrectChars}</span>/
                <span className="text-amber-300">{metrics.extraChars}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          onClick={() => setFocused(true)}
          role="textbox"
          tabIndex={0}
          aria-label="Speed typing input area"
          className={`glass-panel-bright rounded-3xl p-6 md:p-8 cursor-text transition select-none ${
            focused
              ? 'ring-2 ring-cyan-400/60'
              : 'ring-1 ring-slate-700 opacity-85'
          }`}
        >
          <div className="mb-4 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>
              {status === 'idle'
                ? 'Start typing anywhere to begin the clock...'
                : 'Keep going! Space advances word · Ctrl+W clears word'}
            </span>
            <span className={focused ? 'text-emerald-300' : 'text-amber-300'}>
              {focused ? '● READY' : 'CLICK TO FOCUS'}
            </span>
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-2.5 font-mono text-xl md:text-2xl leading-relaxed tracking-wide">
            {visibleWords.map((word, offset) => {
              const wordIdx = windowStart + offset
              const typed = typedWords[wordIdx] ?? ''
              const isCurrent = wordIdx === currentWordIdx
              const isPast = wordIdx < currentWordIdx
              const hasWordError = isPast && typed !== word

              const extraChars =
                typed.length > word.length ? typed.slice(word.length).split('') : []

              return (
                <span
                  key={`${wordIdx}-${word}`}
                  className={`inline-flex items-center rounded px-0.5 ${
                    hasWordError ? 'border-b-2 border-rose-500/80' : ''
                  }`}
                >
                  {word.split('').map((char, charIdx) => {
                    const typedChar = typed[charIdx]
                    const isCaretHere = isCurrent && charIdx === typed.length

                    let colorClass = 'text-slate-500'
                    if (typedChar !== undefined) {
                      colorClass =
                        typedChar === char
                          ? 'text-emerald-300'
                          : 'text-rose-400 bg-rose-500/15 rounded-[2px]'
                    }

                    return (
                      <span key={charIdx} className="relative inline-block">
                        {isCaretHere && (
                          <span className="absolute -left-[1px] top-1 bottom-1 w-[2.5px] rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.95)] animate-pulse" />
                        )}
                        <span className={colorClass}>{char}</span>
                      </span>
                    )
                  })}

                  {extraChars.map((extra, eIdx) => (
                    <span
                      key={`extra-${eIdx}`}
                      className="text-rose-500 bg-rose-500/20 rounded-[2px]"
                    >
                      {extra}
                    </span>
                  ))}

                  {isCurrent && typed.length >= word.length && (
                    <span className="inline-block w-[2.5px] h-6 ml-[1px] rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.95)] animate-pulse" />
                  )}
                </span>
              )
            })}
          </div>
        </div>
      )}

      {/* Optional Synchronized 3D Keyboard */}
      {showKeyboardRig && (
        <Keyboard3DCanvas
          platform={platform}
          pressedCodes={pressedCodes}
          floatingCommandText={
            status === 'running' ? `${metrics.wpm} WPM · ${metrics.accuracy}%` : 'SPEED TYPING'
          }
          showMonitor={false}
          heightClass="h-[260px] md:h-[290px]"
        />
      )}
    </div>
  )
}
