import { TerminalState } from '../../types'
import {
  findBackwardKillWordStart,
  findBackwardWordStart,
  findForwardWordEnd,
  transposeAtCursor,
} from './commandLine'
import { findHistoryMatch } from './commandHistory'

const DEFAULT_HISTORY = [
  'echo $SHELL',
  'bindkey -e',
  'git status -sb',
  'docker compose up -d',
  'npm run build',
]

export function createInitialTerminalState(
  overrides?: Partial<TerminalState>,
): TerminalState {
  return {
    lines: [
      'Last login: Sat Dec 12 22:00:00 on ttys001',
      'zsh 5.9 (arm64-apple-darwin) — ZLE emacs keymap active',
    ],
    prompt: 'mac@terminal-quest ~ % ',
    input: '',
    cursor: 0,
    mark: null,
    killRing: '',
    history: [...DEFAULT_HISTORY],
    historyIndex: -1,
    historySearchActive: false,
    historySearchQuery: '',
    historySearchMatchIndex: -1,
    process: { status: 'idle' },
    keymapMode: 'emacs',
    lastEventMessage: 'Terminal ready. Press any mapped shortcut or type a command.',
    lastActionId: null,
    screenClearedCount: 0,
    ...overrides,
  }
}

function executeShellCommand(state: TerminalState, rawCmd: string): TerminalState {
  const cmd = rawCmd.trim()
  const nextLines = [...state.lines, `${state.prompt}${rawCmd}`]
  const nextHistory =
    cmd && state.history[state.history.length - 1] !== cmd
      ? [...state.history, cmd]
      : [...state.history]

  let nextKeymap = state.keymapMode
  let nextProcess = state.process
  let output: string[] = []
  let actionId = `cmd:${cmd}`

  if (!cmd) {
    return {
      ...state,
      lines: nextLines,
      input: '',
      cursor: 0,
      mark: null,
      historyIndex: -1,
      historySearchActive: false,
      lastActionId: 'cmd:empty',
      lastEventMessage: 'Empty line executed.',
    }
  }

  if (cmd === 'echo $SHELL') {
    output = ['/bin/zsh']
  } else if (cmd === 'bindkey') {
    output = [
      '"^A" beginning-of-line',
      '"^B" backward-char',
      '"^D" delete-char-or-list',
      '"^E" end-of-line',
      '"^F" forward-char',
      '"^H" backward-delete-char',
      '"^K" kill-line',
      '"^L" clear-screen',
      '"^N" down-line-or-history',
      '"^P" up-line-or-history',
      '"^R" history-incremental-search-backward',
      '"^T" transpose-chars',
      '"^U" kill-whole-line',
      '"^W" backward-kill-word',
      '"^Y" yank',
      '"^@" set-mark-command',
      '"^[b" backward-word',
      '"^[d" kill-word',
      '"^[f" forward-word',
      `# Active keymap: ${state.keymapMode} (note: bindkey controls ZLE, not Terminal.app scrollback selection)`,
    ]
  } else if (cmd === 'bindkey -e') {
    nextKeymap = 'emacs'
    output = ['Switched main ZLE keymap to emacs (`bindkey -e`).']
  } else if (cmd === 'bindkey -v') {
    nextKeymap = 'vi-insert'
    output = [
      'Switched main ZLE keymap to viins (`bindkey -v`). Press Esc for vicmd mode.',
    ]
  } else if (cmd === 'bindkey -L') {
    output = [
      'bindkey "^A" beginning-of-line',
      'bindkey "^E" end-of-line',
      'bindkey "^R" history-incremental-search-backward',
      'bindkey "^W" backward-kill-word',
      'bindkey "^@" set-mark-command',
      'bindkey "^[b" backward-word',
      'bindkey "^[f" forward-word',
    ]
  } else if (cmd === "bindkey '^R'" || cmd === 'bindkey "^R"') {
    actionId = "cmd:bindkey '^R'"
    output = ['"^R" history-incremental-search-backward']
  } else if (cmd === 'history' || cmd === 'fc -l') {
    const startIdx = Math.max(0, nextHistory.length - 10)
    output = nextHistory
      .slice(startIdx)
      .map((entry, idx) => `${String(startIdx + idx + 1).padStart(5, ' ')}  ${entry}`)
  } else if (cmd === 'source ~/.zshrc' || cmd === '. ~/.zshrc') {
    actionId = 'cmd:source ~/.zshrc'
    output = [
      'Reloading ~/.zshrc...',
      'Applied ZLE keybindings and shell aliases for current zsh session.',
    ]
  } else if (cmd === 'nano ~/.zshrc') {
    output = [
      '[Simulated nano ~/.zshrc preview]',
      '  # Enable Emacs-style ZLE keybindings',
      '  bindkey -e',
      '  bindkey "^U" backward-kill-line',
      '  export HISTSIZE=10000',
      '[Closed nano buffer cleanly — run `source ~/.zshrc` to apply]',
    ]
  } else if (cmd === 'clear') {
    return {
      ...state,
      lines: [],
      input: '',
      cursor: 0,
      mark: null,
      history: nextHistory,
      historyIndex: -1,
      historySearchActive: false,
      screenClearedCount: state.screenClearedCount + 1,
      lastActionId: 'cmd:clear',
      lastEventMessage: 'Cleared terminal screen.',
    }
  } else if (cmd === 'fg') {
    if (state.process.status === 'suspended') {
      nextProcess = {
        status: 'running',
        processName: state.process.processName ?? 'job',
        statusMessage: 'Resumed foreground job',
      }
      output = [`[1]  + continued  ${state.process.processName ?? 'job'}`]
    } else {
      output = ['fg: no current job']
    }
  } else if (cmd === 'help') {
    output = [
      'Available simulated zsh commands: bindkey, bindkey -e, bindkey -v, bindkey -L, bindkey \'^R\', echo $SHELL, history, fc -l, source ~/.zshrc, nano ~/.zshrc, fg, clear',
    ]
  } else {
    output = [`zsh: simulated command executed -> ${cmd}`]
  }

  return {
    ...state,
    lines: [...nextLines, ...output].slice(-80),
    input: '',
    cursor: 0,
    mark: null,
    history: nextHistory,
    historyIndex: -1,
    historySearchActive: false,
    historySearchQuery: '',
    keymapMode: nextKeymap,
    process: nextProcess,
    lastActionId: actionId,
    lastEventMessage: `Executed: ${cmd}`,
  }
}

export function applyTerminalShortcut(
  state: TerminalState,
  shortcutId: string,
): TerminalState {
  // Handle flow control first: when output is paused by Ctrl+S, only Ctrl+Q (or Ctrl+C) unpauses cleanly
  if (state.process.status === 'paused-output' && shortcutId !== 'ctrl-q' && shortcutId !== 'ctrl-c') {
    return {
      ...state,
      lastEventMessage: 'Output is paused (XOFF via Ctrl + S). Press Ctrl + Q to resume!',
    }
  }

  switch (shortcutId) {
    case 'ctrl-a':
      return {
        ...state,
        cursor: 0,
        lastActionId: 'ctrl-a',
        lastEventMessage: 'Moved cursor to beginning of line (Ctrl + A).',
      }

    case 'ctrl-e':
      return {
        ...state,
        cursor: state.input.length,
        lastActionId: 'ctrl-e',
        lastEventMessage: 'Moved cursor to end of line (Ctrl + E).',
      }

    case 'ctrl-b':
      return {
        ...state,
        cursor: Math.max(0, state.cursor - 1),
        lastActionId: 'ctrl-b',
        lastEventMessage: 'Moved one character backward (Ctrl + B).',
      }

    case 'ctrl-f':
      return {
        ...state,
        cursor: Math.min(state.input.length, state.cursor + 1),
        lastActionId: 'ctrl-f',
        lastEventMessage: 'Moved one character forward (Ctrl + F).',
      }

    case 'opt-b': {
      const nextCursor = findBackwardWordStart(state.input, state.cursor)
      return {
        ...state,
        cursor: nextCursor,
        lastActionId: 'opt-b',
        lastEventMessage: 'Moved one word backward (Option + B).',
      }
    }

    case 'opt-f': {
      const nextCursor = findForwardWordEnd(state.input, state.cursor)
      return {
        ...state,
        cursor: nextCursor,
        lastActionId: 'opt-f',
        lastEventMessage: 'Moved one word forward (Option + F).',
      }
    }

    case 'ctrl-space':
      return {
        ...state,
        mark: state.cursor,
        lastActionId: 'ctrl-space',
        lastEventMessage: `Selection mark set at column ${state.cursor} (Ctrl + Space). Move cursor to extend selection.`,
      }

    case 'select-word-back': {
      const baseMark = state.mark ?? state.cursor
      const nextCursor = findBackwardWordStart(state.input, state.cursor)
      return {
        ...state,
        mark: baseMark,
        cursor: nextCursor,
        lastActionId: 'select-word-back',
        lastEventMessage: 'Extended selection backward by one word.',
      }
    }

    case 'select-word-forward': {
      const baseMark = state.mark ?? state.cursor
      const nextCursor = findForwardWordEnd(state.input, state.cursor)
      return {
        ...state,
        mark: baseMark,
        cursor: nextCursor,
        lastActionId: 'select-word-forward',
        lastEventMessage: 'Extended selection forward by one word.',
      }
    }

    case 'select-to-start': {
      const baseMark = state.mark ?? state.cursor
      return {
        ...state,
        mark: baseMark,
        cursor: 0,
        lastActionId: 'select-to-start',
        lastEventMessage: 'Extended selection to beginning of line.',
      }
    }

    case 'select-to-end': {
      const baseMark = state.mark ?? state.cursor
      return {
        ...state,
        mark: baseMark,
        cursor: state.input.length,
        lastActionId: 'select-to-end',
        lastEventMessage: 'Extended selection to end of line.',
      }
    }

    case 'ctrl-h': {
      if (state.cursor === 0) {
        return { ...state, lastActionId: 'ctrl-h', lastEventMessage: 'At start of line.' }
      }
      const nextInput =
        state.input.slice(0, state.cursor - 1) + state.input.slice(state.cursor)
      return {
        ...state,
        input: nextInput,
        cursor: state.cursor - 1,
        mark: null,
        lastActionId: 'ctrl-h',
        lastEventMessage: 'Deleted character before cursor (Ctrl + H).',
      }
    }

    case 'ctrl-w': {
      const start = findBackwardKillWordStart(state.input, state.cursor)
      const killed = state.input.slice(start, state.cursor)
      const nextInput = state.input.slice(0, start) + state.input.slice(state.cursor)
      return {
        ...state,
        input: nextInput,
        cursor: start,
        mark: null,
        killRing: killed || state.killRing,
        lastActionId: 'ctrl-w',
        lastEventMessage: killed
          ? `Killed previous word "${killed}" (Ctrl + W).`
          : 'Nothing before cursor to kill.',
      }
    }

    case 'opt-d': {
      const end = findForwardWordEnd(state.input, state.cursor)
      const killed = state.input.slice(state.cursor, end)
      const nextInput = state.input.slice(0, state.cursor) + state.input.slice(end)
      return {
        ...state,
        input: nextInput,
        mark: null,
        killRing: killed || state.killRing,
        lastActionId: 'opt-d',
        lastEventMessage: killed
          ? `Killed next word "${killed}" (Option + D).`
          : 'Nothing after cursor to kill.',
      }
    }

    case 'ctrl-u': {
      const killed = state.input.slice(0, state.cursor)
      const nextInput = state.input.slice(state.cursor)
      return {
        ...state,
        input: nextInput,
        cursor: 0,
        mark: null,
        killRing: killed || state.killRing,
        lastActionId: 'ctrl-u',
        lastEventMessage:
          'Deleted everything before cursor (Ctrl + U — readline backward-kill-line).',
      }
    }

    case 'ctrl-k': {
      const killed = state.input.slice(state.cursor)
      const nextInput = state.input.slice(0, state.cursor)
      return {
        ...state,
        input: nextInput,
        mark: null,
        killRing: killed || state.killRing,
        lastActionId: 'ctrl-k',
        lastEventMessage: killed
          ? `Killed to end of line "${killed}" (Ctrl + K).`
          : 'Cursor already at end of line.',
      }
    }

    case 'ctrl-d-delete': {
      if (state.cursor >= state.input.length) {
        return {
          ...state,
          lastActionId: 'ctrl-d-delete',
          lastEventMessage: 'No character under cursor.',
        }
      }
      const nextInput =
        state.input.slice(0, state.cursor) + state.input.slice(state.cursor + 1)
      return {
        ...state,
        input: nextInput,
        mark: null,
        lastActionId: 'ctrl-d-delete',
        lastEventMessage: 'Deleted character under cursor (Ctrl + D).',
      }
    }

    case 'ctrl-t': {
      const { input, cursor } = transposeAtCursor(state.input, state.cursor)
      return {
        ...state,
        input,
        cursor,
        mark: null,
        lastActionId: 'ctrl-t',
        lastEventMessage: 'Transposed characters (Ctrl + T).',
      }
    }

    case 'ctrl-y': {
      if (!state.killRing) {
        return {
          ...state,
          lastActionId: 'ctrl-y',
          lastEventMessage: 'Kill ring is empty — kill text first with Ctrl+W, Ctrl+K, or Ctrl+U.',
        }
      }
      const nextInput =
        state.input.slice(0, state.cursor) +
        state.killRing +
        state.input.slice(state.cursor)
      return {
        ...state,
        input: nextInput,
        cursor: state.cursor + state.killRing.length,
        mark: null,
        lastActionId: 'ctrl-y',
        lastEventMessage: `Yanked "${state.killRing}" from kill ring (Ctrl + Y).`,
      }
    }

    case 'ctrl-l':
      return {
        ...state,
        lines: [],
        screenClearedCount: state.screenClearedCount + 1,
        lastActionId: 'ctrl-l',
        lastEventMessage: 'Cleared terminal screen while keeping current command (Ctrl + L).',
      }

    case 'ctrl-r': {
      if (!state.historySearchActive) {
        const match = findHistoryMatch(state.history, '', 0)
        return {
          ...state,
          historySearchActive: true,
          historySearchQuery: '',
          historySearchMatchIndex: match ? match.index : -1,
          input: match ? match.match : state.input,
          cursor: match ? match.match.length : state.cursor,
          lastActionId: 'ctrl-r',
          lastEventMessage: 'Activated reverse incremental history search (Ctrl + R).',
        }
      }
      // Cycle older match
      const match = findHistoryMatch(state.history, state.historySearchQuery, 1)
      return {
        ...state,
        historySearchMatchIndex: match ? match.index : state.historySearchMatchIndex,
        input: match ? match.match : state.input,
        cursor: match ? match.match.length : state.cursor,
        lastActionId: 'ctrl-r',
        lastEventMessage: 'Cycled history search match (Ctrl + R).',
      }
    }

    case 'ctrl-p': {
      if (state.history.length === 0) return state
      const nextIdx =
        state.historyIndex === -1
          ? state.history.length - 1
          : Math.max(0, state.historyIndex - 1)
      const cmd = state.history[nextIdx]
      return {
        ...state,
        historyIndex: nextIdx,
        historySearchActive: false,
        input: cmd,
        cursor: cmd.length,
        mark: null,
        lastActionId: 'ctrl-p',
        lastEventMessage: `Recalled previous command: "${cmd}" (Ctrl + P).`,
      }
    }

    case 'ctrl-n': {
      if (state.historyIndex === -1) return state
      const nextIdx = state.historyIndex + 1
      if (nextIdx >= state.history.length) {
        return {
          ...state,
          historyIndex: -1,
          input: '',
          cursor: 0,
          mark: null,
          lastActionId: 'ctrl-n',
          lastEventMessage: 'Returned to fresh prompt line (Ctrl + N).',
        }
      }
      const cmd = state.history[nextIdx]
      return {
        ...state,
        historyIndex: nextIdx,
        input: cmd,
        cursor: cmd.length,
        mark: null,
        lastActionId: 'ctrl-n',
        lastEventMessage: `Moved to next command: "${cmd}" (Ctrl + N).`,
      }
    }

    case 'ctrl-c': {
      const interruptedLine = `${state.prompt}${state.input}^C`
      return {
        ...state,
        lines: [...state.lines, interruptedLine].slice(-80),
        input: '',
        cursor: 0,
        mark: null,
        historySearchActive: false,
        historySearchQuery: '',
        process: { status: 'idle', statusMessage: 'Interrupted via SIGINT (^C)' },
        lastActionId: 'ctrl-c',
        lastEventMessage: 'Sent SIGINT (^C) — process/input interrupted.',
      }
    }

    case 'ctrl-z': {
      const procName = state.process.processName || 'foreground-task'
      const msg = `[1]  + suspended  ${procName}`
      return {
        ...state,
        lines: [...state.lines, `${state.prompt}${state.input}^Z`, msg].slice(-80),
        input: '',
        cursor: 0,
        mark: null,
        process: {
          status: 'suspended',
          processName: procName,
          statusMessage: `Suspended ${procName} via SIGTSTP (^Z). Type 'fg' to resume.`,
        },
        lastActionId: 'ctrl-z',
        lastEventMessage: `Sent SIGTSTP (^Z) — suspended ${procName}.`,
      }
    }

    case 'ctrl-d-eof': {
      if (state.input.length > 0) {
        return applyTerminalShortcut(state, 'ctrl-d-delete')
      }
      return {
        ...state,
        lines: [...state.lines, `${state.prompt}logout`, '[Process completed — EOF sent]'].slice(-80),
        process: { status: 'exited', statusMessage: 'Shell exited cleanly via EOF (^D)' },
        lastActionId: 'ctrl-d-eof',
        lastEventMessage: 'Sent EOF (^D) on empty prompt — interactive shell exited.',
      }
    }

    case 'ctrl-s':
      return {
        ...state,
        process: {
          ...state.process,
          status: 'paused-output',
          statusMessage: 'Terminal output frozen (XOFF / ^S). Press Ctrl + Q to resume.',
        },
        lastActionId: 'ctrl-s',
        lastEventMessage: 'Paused terminal output (XOFF / Ctrl + S). Press Ctrl + Q to unfreeze.',
      }

    case 'ctrl-q':
      return {
        ...state,
        process: {
          status: 'idle',
          statusMessage: 'Terminal output resumed (XON / ^Q).',
        },
        lastActionId: 'ctrl-q',
        lastEventMessage: 'Resumed terminal output (XON / Ctrl + Q).',
      }

    default:
      return state
  }
}

export function applyTerminalKeyInput(
  state: TerminalState,
  key: string,
): TerminalState {
  if (state.process.status === 'paused-output') {
    return {
      ...state,
      lastEventMessage: 'Output paused by Ctrl + S. Press Ctrl + Q to resume.',
    }
  }

  if (key === 'Enter') {
    return executeShellCommand(state, state.input)
  }

  if (key === 'Escape') {
    if (state.historySearchActive) {
      return {
        ...state,
        historySearchActive: false,
        historySearchQuery: '',
        lastEventMessage: 'Cancelled history search.',
      }
    }
    if (state.mark !== null) {
      return {
        ...state,
        mark: null,
        lastEventMessage: 'Cleared selection mark.',
      }
    }
    if (state.keymapMode === 'vi-insert') {
      return {
        ...state,
        keymapMode: 'vi-command',
        lastEventMessage: 'Entered Vi Command mode (vicmd).',
      }
    }
    return state
  }

  if (key === 'Backspace') {
    if (state.historySearchActive) {
      const nextQ = state.historySearchQuery.slice(0, -1)
      const match = findHistoryMatch(state.history, nextQ, 0)
      return {
        ...state,
        historySearchQuery: nextQ,
        input: match ? match.match : state.input,
        cursor: match ? match.match.length : state.cursor,
      }
    }
    if (state.cursor === 0) return state
    const nextInput =
      state.input.slice(0, state.cursor - 1) + state.input.slice(state.cursor)
    return {
      ...state,
      input: nextInput,
      cursor: state.cursor - 1,
      mark: null,
    }
  }

  if (key === 'ArrowLeft') {
    return { ...state, cursor: Math.max(0, state.cursor - 1) }
  }
  if (key === 'ArrowRight') {
    return { ...state, cursor: Math.min(state.input.length, state.cursor + 1) }
  }
  if (key === 'ArrowUp') {
    return applyTerminalShortcut(state, 'ctrl-p')
  }
  if (key === 'ArrowDown') {
    return applyTerminalShortcut(state, 'ctrl-n')
  }

  const char = key === 'Space' ? ' ' : key
  if (char.length === 1) {
    if (state.historySearchActive) {
      const nextQ = state.historySearchQuery + char
      const match = findHistoryMatch(state.history, nextQ, 0)
      return {
        ...state,
        historySearchQuery: nextQ,
        input: match ? match.match : state.input,
        cursor: match ? match.match.length : state.cursor,
        historySearchMatchIndex: match ? match.index : -1,
      }
    }

    const nextInput =
      state.input.slice(0, state.cursor) + char + state.input.slice(state.cursor)
    return {
      ...state,
      input: nextInput,
      cursor: state.cursor + 1,
      mark: null,
    }
  }

  return state
}
