import { describe, it, expect } from 'vitest'
import {
  applyTerminalKeyInput,
  applyTerminalShortcut,
  createInitialTerminalState,
} from '../terminalEngine'
import { getSelectedText } from '../textSelection'

describe('Terminal Engine & ZLE Simulation', () => {
  it('handles Level 1 navigation (Ctrl+A, Ctrl+E, Ctrl+B, Ctrl+F, Option+B, Option+F)', () => {
    let s = createInitialTerminalState({ input: 'hello world terminal', cursor: 8 })
    s = applyTerminalShortcut(s, 'ctrl-a')
    expect(s.cursor).toBe(0)

    s = applyTerminalShortcut(s, 'ctrl-e')
    expect(s.cursor).toBe(20)

    s = applyTerminalShortcut(s, 'ctrl-b')
    expect(s.cursor).toBe(19)

    s = applyTerminalShortcut(s, 'ctrl-f')
    expect(s.cursor).toBe(20)

    s = applyTerminalShortcut(s, 'opt-b')
    expect(s.input.slice(s.cursor)).toBe('terminal')

    s = applyTerminalShortcut(s, 'opt-f')
    expect(s.cursor).toBe(20)
  })

  it('handles Level 2 ZLE mark selection (Ctrl+Space then Option+B / Ctrl+A)', () => {
    let s = createInitialTerminalState({
      input: 'hello world testing terminal',
      cursor: 28,
    })
    s = applyTerminalShortcut(s, 'ctrl-space')
    expect(s.mark).toBe(28)

    s = applyTerminalShortcut(s, 'opt-b')
    expect(getSelectedText(s.input, s.cursor, s.mark)).toBe('terminal')

    s = applyTerminalShortcut(s, 'ctrl-a')
    expect(getSelectedText(s.input, s.cursor, s.mark)).toBe(
      'hello world testing terminal',
    )
  })

  it('handles Level 3 deletions (Ctrl+H, Ctrl+W, Option+D, Ctrl+U, Ctrl+K, Ctrl+D)', () => {
    let s = createInitialTerminalState({ input: 'one two three four', cursor: 18 })
    s = applyTerminalShortcut(s, 'ctrl-w')
    expect(s.input).toBe('one two three ')
    expect(s.killRing).toBe('four')

    s = applyTerminalShortcut(s, 'ctrl-a')
    s = applyTerminalShortcut(s, 'opt-d')
    expect(s.input).toBe(' two three ')

    s = applyTerminalShortcut(s, 'ctrl-d-delete')
    expect(s.input).toBe('two three ')

    s = applyTerminalShortcut(s, 'ctrl-f')
    s = applyTerminalShortcut(s, 'ctrl-h')
    expect(s.input).toBe('wo three ')

    s = applyTerminalShortcut(s, 'opt-f')
    s = applyTerminalShortcut(s, 'ctrl-u')
    expect(s.input).toBe(' three ')

    s = applyTerminalShortcut(s, 'ctrl-k')
    expect(s.input).toBe('')
  })

  it('handles Level 4 editing (Ctrl+T, Ctrl+Y, Ctrl+L, Ctrl+R, Ctrl+P, Ctrl+N)', () => {
    let s = createInitialTerminalState({ input: 'gti status', cursor: 3 })
    s = applyTerminalShortcut(s, 'ctrl-t')
    expect(s.input).toBe('git status')

    s = applyTerminalShortcut(s, 'ctrl-k')
    expect(s.killRing).toBe(' status')
    s = applyTerminalShortcut(s, 'ctrl-y')
    expect(s.input).toBe('git status')

    s = applyTerminalShortcut(s, 'ctrl-l')
    expect(s.lines).toHaveLength(0)
    expect(s.input).toBe('git status')

    s = applyTerminalShortcut(s, 'ctrl-p')
    expect(s.input).toBe('npm run build')

    s = applyTerminalShortcut(s, 'ctrl-n')
    expect(s.input).toBe('')

    s = applyTerminalShortcut(s, 'ctrl-r')
    expect(s.historySearchActive).toBe(true)
  })

  it('handles Level 5 process control (Ctrl+Z, Ctrl+S, Ctrl+Q, Ctrl+C, Ctrl+D EOF)', () => {
    let s = createInitialTerminalState({
      input: '',
      cursor: 0,
      process: { status: 'running', processName: 'vite' },
    })
    s = applyTerminalShortcut(s, 'ctrl-z')
    expect(s.process.status).toBe('suspended')

    s = applyTerminalShortcut(s, 'ctrl-s')
    expect(s.process.status).toBe('paused-output')

    s = applyTerminalShortcut(s, 'ctrl-q')
    expect(s.process.status).toBe('idle')

    s = applyTerminalShortcut(s, 'ctrl-c')
    expect(s.process.status).toBe('idle')

    s = applyTerminalShortcut(s, 'ctrl-d-eof')
    expect(s.process.status).toBe('exited')
  })

  it('executes Level 6 zsh and bindkey commands', () => {
    let s = createInitialTerminalState()
    for (const ch of 'bindkey -v') {
      s = applyTerminalKeyInput(s, ch)
    }
    s = applyTerminalKeyInput(s, 'Enter')
    expect(s.keymapMode).toBe('vi-insert')
    expect(s.lastActionId).toBe('cmd:bindkey -v')

    for (const ch of 'bindkey -e') {
      s = applyTerminalKeyInput(s, ch)
    }
    s = applyTerminalKeyInput(s, 'Enter')
    expect(s.keymapMode).toBe('emacs')

    for (const ch of 'echo $SHELL') {
      s = applyTerminalKeyInput(s, ch)
    }
    s = applyTerminalKeyInput(s, 'Enter')
    expect(s.lines[s.lines.length - 1]).toBe('/bin/zsh')
  })
})
