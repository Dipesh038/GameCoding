import { useCallback, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import {
  applyTerminalKeyInput,
  applyTerminalShortcut,
  createInitialTerminalState,
} from '../features/terminal/terminalEngine'
import { useKeyboard } from '../hooks/useKeyboard'
import { useKeyMapping } from '../hooks/useKeyMapping'
import { useGameProgress } from '../hooks/useGameProgress'
import { useSettingsStore } from '../stores/settingsStore'
import { Keyboard3DCanvas } from '../components/Keyboard3D/Keyboard3DCanvas'
import { VirtualTerminal } from '../components/Terminal3D/VirtualTerminal'
import { ShortcutDefinition, TerminalState } from '../types'

interface PracticePreset {
  id: string
  label: string
  description: string
  state: Partial<TerminalState>
}

const PRESETS: PracticePreset[] = [
  {
    id: 'navigate',
    label: 'Navigate Lines & Words',
    description: 'Practice Ctrl+A, Ctrl+E, Ctrl+B, Ctrl+F, Option+B, Option+F.',
    state: {
      input: 'kubectl get pods --namespace=production --watch',
      cursor: 24,
      process: { status: 'idle' },
    },
  },
  {
    id: 'select',
    label: 'Select Words (ZLE Mark)',
    description: 'Set mark with Ctrl+Space, then move with Option+B/F or Ctrl+A/E.',
    state: {
      input: 'hello world testing terminal selection',
      cursor: 38,
      process: { status: 'idle' },
    },
  },
  {
    id: 'delete',
    label: 'Delete & Kill Ring',
    description: 'Kill words/lines with Ctrl+W, Option+D, Ctrl+U, Ctrl+K, then yank with Ctrl+Y.',
    state: {
      input: 'rsync -avz --delete ./dist/ user@server:/var/www/app',
      cursor: 28,
      process: { status: 'idle' },
    },
  },
  {
    id: 'history',
    label: 'Edit & Search History',
    description: 'Fix `gti` with Ctrl+T, search history with Ctrl+R, cycle with Ctrl+P/N.',
    state: {
      input: 'gti push origin main',
      cursor: 3,
      history: [
        'echo $SHELL',
        'bindkey -e',
        'docker compose up -d',
        'git status -sb',
        'npm run test',
      ],
      process: { status: 'idle' },
    },
  },
  {
    id: 'process',
    label: 'Process Control & Signals',
    description: 'Test Ctrl+Z (suspend), Ctrl+S/Q (flow pause/resume), Ctrl+C, Ctrl+D.',
    state: {
      input: '',
      cursor: 0,
      process: {
        status: 'running',
        processName: 'vite dev --port 5173',
        statusMessage: 'Simulating foreground dev server...',
      },
    },
  },
  {
    id: 'zsh',
    label: 'zsh & bindkey Shell',
    description: 'Type `bindkey`, `bindkey -v`, `bindkey -e`, `history`, `echo $SHELL`, `source ~/.zshrc`.',
    state: {
      input: '',
      cursor: 0,
      process: { status: 'idle' },
    },
  },
]

export function PracticePage() {
  const { platform } = useKeyMapping()
  const { recordAttempt } = useGameProgress(true)
  const capturePaused = useSettingsStore((s) => s.capturePaused)
  const setCapturePaused = useSettingsStore((s) => s.setCapturePaused)

  const [activePreset, setActivePreset] = useState(PRESETS[0])
  const [focused, setFocused] = useState(true)
  const [terminalState, setTerminalState] = useState<TerminalState>(() =>
    createInitialTerminalState(PRESETS[0].state),
  )
  const [lastShortcutName, setLastShortcutName] = useState<string>('Ready')

  const loadPreset = (preset: PracticePreset) => {
    setActivePreset(preset)
    setTerminalState(createInitialTerminalState(preset.state))
    setLastShortcutName('Ready')
  }

  const handleShortcut = useCallback(
    (shortcut: ShortcutDefinition) => {
      setTerminalState((prev) => applyTerminalShortcut(prev, shortcut.id))
      setLastShortcutName(shortcut.name)
      recordAttempt(shortcut.id, true, 750, 5)
    },
    [recordAttempt],
  )

  const handleTextKey = useCallback((key: string) => {
    setTerminalState((prev) => applyTerminalKeyInput(prev, key))
  }, [])

  const { pressedCodes, pendingPrefix } = useKeyboard({
    enabled: focused,
    terminalState,
    allowTyping: true,
    onShortcut: handleShortcut,
    onTextKey: handleTextKey,
  })

  return (
    <div className="space-y-5 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
            Practice Arena · Freeform Sandbox
          </h1>
          <p className="text-sm text-slate-400">
            Unlimited practice with zero countdown. Experiment freely with every zsh
            shortcut.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadPreset(activePreset)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Sandbox</span>
        </button>
      </div>

      {/* Scenario Selector */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => loadPreset(preset)}
            className={`rounded-xl border p-3 text-left transition ${
              activePreset.id === preset.id
                ? 'border-cyan-400/60 bg-cyan-950/35 text-white'
                : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="text-xs font-bold text-cyan-300">{preset.label}</div>
            <div className="mt-0.5 text-[11px] text-slate-400">{preset.description}</div>
          </button>
        ))}
      </div>

      <VirtualTerminal
        state={terminalState}
        focused={focused}
        onFocusToggle={() => setFocused((f) => !f)}
        capturePaused={capturePaused}
        onTogglePauseCapture={() => setCapturePaused(!capturePaused)}
        pendingSequencePrefix={pendingPrefix}
      />

      <Keyboard3DCanvas
        platform={platform}
        pressedCodes={pressedCodes}
        floatingCommandText={lastShortcutName}
        progressPercent={100}
        terminalLinePreview={`${terminalState.prompt}${terminalState.input}`}
        heightClass="h-[300px] md:h-[340px]"
      />
    </div>
  )
}
