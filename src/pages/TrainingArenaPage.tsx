import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { MISSIONS } from '../data/missions'
import { SHORTCUT_MAP } from '../data/shortcuts'
import {
  applyTerminalKeyInput,
  applyTerminalShortcut,
  createInitialTerminalState,
} from '../features/terminal/terminalEngine'
import { chordToPhysicalCodes } from '../features/keyboard/keyNormalizer'
import { explainMismatch } from '../features/keyboard/shortcutValidator'
import { useKeyboard } from '../hooks/useKeyboard'
import { useKeyMapping } from '../hooks/useKeyMapping'
import { useGameProgress } from '../hooks/useGameProgress'
import { useSettingsStore } from '../stores/settingsStore'
import { Keyboard3DCanvas } from '../components/Keyboard3D/Keyboard3DCanvas'
import { VirtualTerminal } from '../components/Terminal3D/VirtualTerminal'
import { ShortcutBadge } from '../components/ShortcutDisplay/ShortcutBadge'
import { audioEngine } from '../utils/audioEngine'
import { NormalizedKeyEvent, ShortcutDefinition, TerminalState } from '../types'

function buildInitialStateForMission(missionId: string): TerminalState {
  const mission = MISSIONS.find((m) => m.id === missionId) ?? MISSIONS[0]
  return createInitialTerminalState({
    input: mission.initialInput,
    cursor: mission.initialCursor,
    history: mission.initialHistory ?? [
      'echo $SHELL',
      'git status -sb',
      'docker compose up -d',
      'npm run build',
    ],
    process: mission.initialProcess ?? { status: 'idle' },
  })
}

export function TrainingArenaPage() {
  const {
    selectedMissionId,
    setSelectedMissionId,
    completedMissions,
    completeMission,
    recordAttempt,
    setCurrentPage,
  } = useGameProgress(true)

  const { platform, mappings } = useKeyMapping()
  const capturePaused = useSettingsStore((s) => s.capturePaused)
  const setCapturePaused = useSettingsStore((s) => s.setCapturePaused)
  const showKeyHints = useSettingsStore((s) => s.showKeyHints)
  const setShowKeyHints = useSettingsStore((s) => s.setShowKeyHints)
  const muted = useSettingsStore((s) => s.muted)
  const masterVolume = useSettingsStore((s) => s.masterVolume)
  const sfxVolume = useSettingsStore((s) => s.sfxVolume)

  const mission = useMemo(
    () => MISSIONS.find((m) => m.id === selectedMissionId) ?? MISSIONS[0],
    [selectedMissionId],
  )

  const [terminalState, setTerminalState] = useState<TerminalState>(() =>
    buildInitialStateForMission(mission.id),
  )
  const [stepIndex, setStepIndex] = useState(0)
  const [missionFinished, setMissionFinished] = useState(false)
  const [focused, setFocused] = useState(true)
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info'
    message: string
  } | null>(null)
  const [errorCodes, setErrorCodes] = useState<Set<string>>(new Set())
  const [successCodes, setSuccessCodes] = useState<Set<string>>(new Set())
  const stepStartRef = useRef<number>(Date.now())

  const resetMission = useCallback(
    (targetMissionId = mission.id) => {
      setTerminalState(buildInitialStateForMission(targetMissionId))
      setStepIndex(0)
      setMissionFinished(false)
      setFeedback({
        type: 'info',
        message: 'Mission initialized. Follow Step 1 on your physical keyboard.',
      })
      setErrorCodes(new Set())
      setSuccessCodes(new Set())
      stepStartRef.current = Date.now()
    },
    [mission.id],
  )

  useEffect(() => {
    resetMission(mission.id)
  }, [mission.id, resetMission])

  const currentStep = mission.steps[stepIndex]

  // Physical keys to highlight on the 3D keyboard for the active step
  const highlightedCodes = useMemo(() => {
    if (!showKeyHints || missionFinished || !currentStep) return new Set<string>()
    const codes = new Set<string>()
    if (currentStep.expectedShortcutIds?.length) {
      const targetId = currentStep.expectedShortcutIds[0]
      const combo = mappings[targetId] ?? SHORTCUT_MAP[targetId]?.defaultCombo
      if (combo) {
        combo.steps.forEach((chord) => {
          chordToPhysicalCodes(chord).forEach((c) => codes.add(c))
        })
      }
    } else if (currentStep.expectedCommand) {
      codes.add('Enter')
    }
    return codes
  }, [showKeyHints, missionFinished, currentStep, mappings])

  const advanceIfValidated = useCallback(
    (nextTerminal: TerminalState, lastShortcutId: string | null) => {
      if (missionFinished || !currentStep) return
      const passed = currentStep.validate(nextTerminal, lastShortcutId)
      if (passed) {
        const elapsed = Math.max(200, Date.now() - stepStartRef.current)
        if (lastShortcutId) {
          recordAttempt(lastShortcutId, true, elapsed, 20)
        }
        if (!muted) {
          audioEngine.playSuccess(masterVolume * sfxVolume)
        }
        setErrorCodes(new Set())
        if (lastShortcutId) {
          const combo = mappings[lastShortcutId] ?? SHORTCUT_MAP[lastShortcutId]?.defaultCombo
          if (combo) {
            const flash = new Set<string>()
            combo.steps.forEach((s) => chordToPhysicalCodes(s).forEach((c) => flash.add(c)))
            setSuccessCodes(flash)
            window.setTimeout(() => setSuccessCodes(new Set()), 450)
          }
        }

        if (stepIndex + 1 >= mission.steps.length) {
          setMissionFinished(true)
          completeMission(mission.id, mission.xpReward)
          setFeedback({
            type: 'success',
            message: `Mission ${mission.number} complete! +${mission.xpReward} XP awarded.`,
          })
        } else {
          setStepIndex((i) => i + 1)
          stepStartRef.current = Date.now()
          setFeedback({
            type: 'success',
            message: `Step ${stepIndex + 1} verified! Proceed to Step ${stepIndex + 2}.`,
          })
        }
      }
    },
    [
      missionFinished,
      currentStep,
      recordAttempt,
      muted,
      masterVolume,
      sfxVolume,
      mappings,
      stepIndex,
      mission.steps.length,
      mission.id,
      mission.number,
      mission.xpReward,
      completeMission,
    ],
  )

  const handleShortcut = useCallback(
    (shortcut: ShortcutDefinition, event: NormalizedKeyEvent) => {
      if (
        !missionFinished &&
        currentStep?.expectedCommand?.includes('^') &&
        shortcut.id === 'ctrl-r'
      ) {
        setFeedback({
          type: 'info',
          message:
            "Tip: In bindkey '^R', type the caret ^ using Shift + 6 (not the Control key), then uppercase R.",
        })
        return
      }

      const nextState = applyTerminalShortcut(terminalState, shortcut.id)
      setTerminalState(nextState)

      if (missionFinished || !currentStep) return

      // Check if step expects a shortcut
      if (currentStep.expectedShortcutIds?.length) {
        const isExpected = currentStep.expectedShortcutIds.includes(shortcut.id)
        const stepPassed = currentStep.validate(nextState, shortcut.id)

        if (stepPassed) {
          advanceIfValidated(nextState, shortcut.id)
          return
        }

        if (!isExpected) {
          const expectedId = currentStep.expectedShortcutIds[0]
          const expectedCombo =
            mappings[expectedId] ?? SHORTCUT_MAP[expectedId]?.defaultCombo
          const reason = expectedCombo
            ? explainMismatch(event.chord, expectedCombo.steps[0], platform)
            : `Triggered ${shortcut.name}, but this step expects ${currentStep.hint}.`

          recordAttempt(expectedId, false)
          if (!muted) audioEngine.playError(masterVolume * sfxVolume)
          if (event.code) {
            setErrorCodes(new Set([event.code]))
            window.setTimeout(() => setErrorCodes(new Set()), 550)
          }
          setFeedback({ type: 'error', message: reason })
        }
      }
    },
    [
      terminalState,
      missionFinished,
      currentStep,
      advanceIfValidated,
      mappings,
      platform,
      recordAttempt,
      muted,
      masterVolume,
      sfxVolume,
    ],
  )

  const handleTextKey = useCallback(
    (key: string, event: NormalizedKeyEvent) => {
      const nextState = applyTerminalKeyInput(terminalState, key)
      setTerminalState(nextState)

      if (missionFinished || !currentStep) return

      // If this step expects a shortcut (not free typing) and user pressed a letter without Ctrl/Option
      if (
        currentStep.expectedShortcutIds?.length &&
        !currentStep.expectedCommand &&
        key.length === 1
      ) {
        const expectedId = currentStep.expectedShortcutIds[0]
        const expectedCombo =
          mappings[expectedId] ?? SHORTCUT_MAP[expectedId]?.defaultCombo
        if (expectedCombo) {
          const reason = explainMismatch(event.chord, expectedCombo.steps[0], platform)
          recordAttempt(expectedId, false)
          if (!muted) audioEngine.playError(masterVolume * sfxVolume)
          if (event.code) {
            setErrorCodes(new Set([event.code]))
            window.setTimeout(() => setErrorCodes(new Set()), 500)
          }
          setFeedback({ type: 'error', message: reason })
        }
        return
      }

      if (key === 'Enter') {
        advanceIfValidated(nextState, null)
      }
    },
    [
      terminalState,
      missionFinished,
      currentStep,
      mappings,
      platform,
      recordAttempt,
      muted,
      masterVolume,
      sfxVolume,
      advanceIfValidated,
    ],
  )

  const handleUnmatchedModifier = useCallback(
    (event: NormalizedKeyEvent) => {
      if (missionFinished || !currentStep) return
      if (currentStep.expectedCommand?.includes('^') && event.modifiers.ctrl) {
        setFeedback({
          type: 'info',
          message:
            "Tip: To type '^' in bindkey '^R', hold Shift and press 6 (Shift + 6), not the Control key.",
        })
        return
      }
      if (currentStep.expectedShortcutIds?.length) {
        const expectedId = currentStep.expectedShortcutIds[0]
        const expectedCombo =
          mappings[expectedId] ?? SHORTCUT_MAP[expectedId]?.defaultCombo
        const reason = expectedCombo
          ? explainMismatch(event.chord, expectedCombo.steps[0], platform)
          : `Pressed ${event.displayLabel} — no shortcut mapped to that combination.`
        recordAttempt(expectedId, false)
        if (!muted) audioEngine.playError(masterVolume * sfxVolume)
        setFeedback({ type: 'error', message: reason })
      } else {
        setFeedback({
          type: 'info',
          message: `Pressed ${event.displayLabel} (not mapped while typing command).`,
        })
      }
    },
    [
      missionFinished,
      currentStep,
      mappings,
      platform,
      recordAttempt,
      muted,
      masterVolume,
      sfxVolume,
    ],
  )

  const { pressedCodes, pendingPrefix } = useKeyboard({
    enabled: focused,
    terminalState,
    allowTyping: true,
    onShortcut: handleShortcut,
    onTextKey: handleTextKey,
    onUnmatchedModifierCombo: handleUnmatchedModifier,
  })

  const progressPct = missionFinished
    ? 100
    : Math.round((stepIndex / mission.steps.length) * 100)

  const nextMission = MISSIONS.find((m) => m.number === mission.number + 1)

  return (
    <div className="space-y-5 pb-10">
      {/* Mobile keyboard notice */}
      <div className="lg:hidden rounded-xl border border-amber-500/40 bg-amber-950/40 px-4 py-2.5 text-xs text-amber-200 flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
        <span>
          A physical desktop/laptop keyboard is required for live Ctrl/Option shortcut
          missions.
        </span>
      </div>

      {/* Header + Mission Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">
            3D Command Rig · Mission {mission.number} of {MISSIONS.length}
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            {mission.title}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select mission"
            value={mission.id}
            onChange={(e) => setSelectedMissionId(e.target.value)}
            className="rounded-xl border border-cyan-500/30 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200"
          >
            {MISSIONS.map((m) => (
              <option key={m.id} value={m.id}>
                Mission {m.number}: {m.title}{' '}
                {completedMissions.includes(m.id) ? '✓' : ''}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowKeyHints(!showKeyHints)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40"
          >
            {showKeyHints ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{showKeyHints ? 'Hints On' : 'Hints Off'}</span>
          </button>
          <button
            type="button"
            onClick={() => resetMission(mission.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Mission Objectives Panel + Virtual Terminal */}
      <div className="grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-5 glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-purple-300">
                Mission Briefing
              </span>
              <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-xs font-mono text-emerald-300">
                +{mission.xpReward} XP
              </span>
            </div>
            <p className="text-xs md:text-sm text-slate-300">{mission.briefing}</p>

            <div className="space-y-2 pt-1">
              {mission.steps.map((step, idx) => {
                const done = missionFinished || idx < stepIndex
                const active = !missionFinished && idx === stepIndex
                const expectedCombo =
                  step.expectedShortcutIds?.[0]
                    ? mappings[step.expectedShortcutIds[0]]?.display ??
                      SHORTCUT_MAP[step.expectedShortcutIds[0]]?.defaultCombo.display
                    : null

                return (
                  <div
                    key={step.id}
                    className={`rounded-xl border p-3 transition ${
                      done
                        ? 'border-emerald-500/35 bg-emerald-950/25 text-emerald-200'
                        : active
                          ? 'border-cyan-400/60 bg-cyan-950/35 text-white shadow-[0_0_16px_rgba(34,211,238,0.16)]'
                          : 'border-slate-800 bg-slate-950/40 text-slate-400'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <CheckCircle2
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            done
                              ? 'text-emerald-400'
                              : active
                                ? 'text-cyan-400'
                                : 'text-slate-600'
                          }`}
                        />
                        <div>
                          <div className="text-xs font-semibold">
                            Step {idx + 1}: {step.instruction}
                          </div>
                          {active && showKeyHints && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-cyan-200">
                              <span>Hint:</span>
                              {expectedCombo ? (
                                <ShortcutBadge comboDisplay={expectedCombo} size="sm" />
                              ) : (
                                <code className="rounded bg-slate-900 px-1.5 py-0.5 text-cyan-300">
                                  {step.expectedCommand}
                                </code>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {missionFinished && (
            <div className="rounded-xl border border-emerald-400/45 bg-emerald-950/40 p-4 space-y-3">
              <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
                <Sparkles className="h-4 w-4" />
                <span>Mission Accomplished!</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {nextMission ? (
                  <button
                    type="button"
                    onClick={() => setSelectedMissionId(nextMission.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-300"
                  >
                    <span>Next: Mission {nextMission.number}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCurrentPage('stats')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-purple-400 px-3 py-1.5 text-xs font-bold text-slate-950"
                  >
                    <span>View Final Stats &amp; Badges</span>
                  </button>
                )}
              </div>
            </div>
          )}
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
            highlightedCodes={highlightedCodes}
            errorCodes={errorCodes}
            successCodes={successCodes}
            floatingCommandText={
              missionFinished
                ? 'MISSION COMPLETE'
                : currentStep?.expectedShortcutIds?.[0]
                  ? (mappings[currentStep.expectedShortcutIds[0]]?.display ??
                    SHORTCUT_MAP[currentStep.expectedShortcutIds[0]]?.defaultCombo.display)
                  : currentStep?.expectedCommand
            }
            progressPercent={progressPct}
            terminalLinePreview={`${terminalState.prompt}${terminalState.input}`}
            heightClass="h-[300px] md:h-[340px]"
          />
        </div>
      </div>
    </div>
  )
}
