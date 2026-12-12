import { describe, it, expect } from 'vitest'
import { normalizeKeyboardEvent } from '../keyNormalizer'
import {
  exportMappingsToJson,
  getEffectiveMappings,
  importMappingsFromJson,
  matchShortcutChord,
} from '../keyMapper'
import { explainMismatch, findMappingConflicts } from '../shortcutValidator'
import { createInitialTerminalState } from '../../terminal/terminalEngine'

function makeKeyEvent(init: KeyboardEventInit & { code: string }): KeyboardEvent {
  return new KeyboardEvent('keydown', init)
}

describe('Keyboard Normalization & Mapping', () => {
  it('resolves macOS Option+B special character "∫" via physical code KeyB', () => {
    const ev = makeKeyEvent({ key: '∫', code: 'KeyB', altKey: true })
    const norm = normalizeKeyboardEvent(ev, 'macos')
    expect(norm.normalizedKey).toBe('b')
    expect(norm.modifiers.alt).toBe(true)
    expect(norm.displayLabel).toBe('Option + B')
  })

  it('normalizes Ctrl+Space cleanly without deprecated keyCode', () => {
    const ev = makeKeyEvent({ key: ' ', code: 'Space', ctrlKey: true })
    const norm = normalizeKeyboardEvent(ev, 'macos')
    expect(norm.normalizedKey).toBe('Space')
    expect(norm.modifiers.ctrl).toBe(true)
    expect(norm.displayLabel).toBe('Ctrl + Space')
  })

  it('preserves uppercase letters for Shift and CapsLock and treats CapsLock as modifier-only', () => {
    const shiftS = normalizeKeyboardEvent(
      makeKeyEvent({ key: 'S', code: 'KeyS', shiftKey: true }),
      'macos',
    )
    expect(shiftS.normalizedKey).toBe('S')
    expect(shiftS.isModifierOnly).toBe(false)

    const caps = normalizeKeyboardEvent(
      makeKeyEvent({ key: 'CapsLock', code: 'CapsLock' }),
      'macos',
    )
    expect(caps.isModifierOnly).toBe(true)
  })

  it('matches 2-step sequence Ctrl+Space followed by Option+B', () => {
    const mappings = getEffectiveMappings('macos-zsh', {})
    const state = createInitialTerminalState({ input: 'hello world', cursor: 11 })

    const step1 = normalizeKeyboardEvent(
      makeKeyEvent({ key: ' ', code: 'Space', ctrlKey: true }),
      'macos',
    )
    const res1 = matchShortcutChord(step1.chord, null, mappings, state)
    expect(res1.matchedShortcut?.id).toBe('ctrl-space')
    expect(res1.sequencePending).toBe(true)

    const step2 = normalizeKeyboardEvent(
      makeKeyEvent({ key: '∫', code: 'KeyB', altKey: true }),
      'macos',
    )
    const res2 = matchShortcutChord(step2.chord, step1.chord, mappings, state)
    expect(res2.matchedShortcut?.id).toBe('select-word-back')
    expect(res2.sequencePending).toBe(false)
  })

  it('disambiguates Ctrl+D between delete-char-under and send-eof by buffer content', () => {
    const mappings = getEffectiveMappings('macos-zsh', {})
    const ev = normalizeKeyboardEvent(
      makeKeyEvent({ key: 'd', code: 'KeyD', ctrlKey: true }),
      'macos',
    )

    const nonEmpty = createInitialTerminalState({ input: 'abc', cursor: 1 })
    expect(matchShortcutChord(ev.chord, null, mappings, nonEmpty).matchedShortcut?.id).toBe(
      'ctrl-d-delete',
    )

    const empty = createInitialTerminalState({ input: '', cursor: 0 })
    expect(matchShortcutChord(ev.chord, null, mappings, empty).matchedShortcut?.id).toBe(
      'ctrl-d-eof',
    )
  })

  it('detects conflicts and exports/imports JSON safely', () => {
    const mappings = getEffectiveMappings('macos-zsh', {})
    expect(findMappingConflicts(mappings)).toHaveLength(0)

    const conflicted = { ...mappings, 'ctrl-e': mappings['ctrl-a'] }
    expect(findMappingConflicts(conflicted).length).toBeGreaterThan(0)

    const json = exportMappingsToJson('macos-zsh', mappings)
    const imported = importMappingsFromJson(json)
    expect(imported.conflicts).toHaveLength(0)
    expect(imported.mappings['ctrl-a'].display).toBe('Ctrl + A')
  })

  it('explains modifier mismatch clearly', () => {
    const msg = explainMismatch(
      { key: 'b', meta: true },
      { key: 'b', alt: true },
      'macos',
    )
    expect(msg).toContain('Option')
  })
})
