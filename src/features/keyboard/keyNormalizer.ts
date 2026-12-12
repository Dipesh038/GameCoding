import {
  KeyChord,
  KeyboardPlatform,
  ModifiersState,
  NormalizedKeyEvent,
} from '../../types'
import { ALL_KEYBOARD_KEYS } from '../../data/keyboardLayouts'

const MODIFIER_CODES = new Set([
  'ControlLeft',
  'ControlRight',
  'AltLeft',
  'AltRight',
  'ShiftLeft',
  'ShiftRight',
  'MetaLeft',
  'MetaRight',
  'CapsLock',
])

const MODIFIER_KEYS = new Set(['Control', 'Alt', 'Shift', 'Meta', 'CapsLock'])

const SUPPORTED_CODES = new Set(ALL_KEYBOARD_KEYS.map((k) => k.code))

/**
 * Extracts a canonical logical key from KeyboardEvent.code + KeyboardEvent.key.
 * Uses KeyboardEvent.code when Alt/Ctrl/Meta is held so macOS Option dead/special
 * characters (e.g. Option+B -> '∫', Option+F -> 'ƒ', Option+D -> '∂') resolve
 * reliably to 'b', 'f', 'd'. Never uses deprecated keyCode.
 */
export function resolveLogicalKey(
  e: Pick<KeyboardEvent, 'key' | 'code' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'>,
): string {
  const code = e.code || ''
  if (code === 'Space') return 'Space'
  if (code === 'Enter' || code === 'NumpadEnter') return 'Enter'
  if (code === 'Escape') return 'Escape'
  if (code === 'Backspace') return 'Backspace'
  if (code === 'Tab') return 'Tab'
  if (code.startsWith('Arrow')) return code

  // Physical alpha keys when Ctrl/Alt/Meta is held: KeyA..KeyZ -> 'a'..'z'
  if (/^Key[A-Z]$/.test(code) && (e.altKey || e.ctrlKey || e.metaKey)) {
    return code.slice(3).toLowerCase()
  }

  // Digit keys when Alt/Ctrl modifies them
  if (/^Digit[0-9]$/.test(code) && (e.altKey || e.ctrlKey)) {
    return code.slice(5)
  }

  if (e.key === ' ') return 'Space'
  // Handle macOS International/European dead-key caret (Shift + 6 -> Dead)
  if (e.key === 'Dead' && code === 'Digit6' && e.shiftKey) return '^'
  // Preserve exact character case/symbol for Shift and CapsLock text input
  if (e.key.length === 1) return e.key
  return e.key
}

export function formatChordDisplay(
  chord: KeyChord,
  platform: KeyboardPlatform = 'macos',
): string {
  const parts: string[] = []
  if (chord.ctrl) parts.push('Ctrl')
  if (chord.alt) parts.push(platform === 'macos' ? 'Option' : 'Alt')
  if (chord.shift) parts.push('Shift')
  if (chord.meta) parts.push(platform === 'macos' ? 'Cmd' : 'Win')

  const keyUpper =
    chord.key.length === 1 ? chord.key.toUpperCase() : chord.key
  if (!MODIFIER_KEYS.has(chord.key)) {
    parts.push(keyUpper)
  }
  return parts.join(' + ')
}

export function normalizeKeyboardEvent(
  e: KeyboardEvent,
  platform: KeyboardPlatform = 'macos',
): NormalizedKeyEvent {
  const modifiers: ModifiersState = {
    ctrl: Boolean(e.ctrlKey),
    alt: Boolean(e.altKey),
    shift: Boolean(e.shiftKey),
    meta: Boolean(e.metaKey),
  }

  const isModifierOnly =
    MODIFIER_CODES.has(e.code) || MODIFIER_KEYS.has(e.key)
  const normalizedKey = resolveLogicalKey(e)
  const chord: KeyChord = {
    key: normalizedKey,
    code: e.code || undefined,
    ctrl: modifiers.ctrl || undefined,
    alt: modifiers.alt || undefined,
    shift: modifiers.shift || undefined,
    meta: modifiers.meta || undefined,
  }

  const displayLabel = isModifierOnly
    ? [
        modifiers.ctrl ? 'Ctrl' : null,
        modifiers.alt ? (platform === 'macos' ? 'Option' : 'Alt') : null,
        modifiers.shift ? 'Shift' : null,
        modifiers.meta ? (platform === 'macos' ? 'Cmd' : 'Win') : null,
      ]
        .filter(Boolean)
        .join(' + ') || e.key
    : formatChordDisplay(chord, platform)

  return {
    rawKey: e.key,
    normalizedKey,
    code: e.code,
    modifiers,
    repeat: Boolean(e.repeat),
    isModifierOnly,
    supported: SUPPORTED_CODES.has(e.code) || normalizedKey.length === 1,
    displayLabel,
    chord,
    timestamp: Date.now(),
  }
}

/**
 * Converts a chord to the physical key codes that should illuminate on the 3D keyboard.
 */
export function chordToPhysicalCodes(chord: KeyChord): string[] {
  const codes: string[] = []
  if (chord.ctrl) codes.push('ControlLeft')
  if (chord.alt) codes.push('AltLeft')
  if (chord.shift) codes.push('ShiftLeft')
  if (chord.meta) codes.push('MetaLeft')

  if (chord.code) {
    codes.push(chord.code)
  } else if (/^[a-z]$/i.test(chord.key)) {
    codes.push(`Key${chord.key.toUpperCase()}`)
  } else if (/^[0-9]$/.test(chord.key)) {
    codes.push(`Digit${chord.key}`)
  } else if (chord.key === 'Space') {
    codes.push('Space')
  } else if (chord.key === 'Enter') {
    codes.push('Enter')
  } else if (chord.key === 'Escape') {
    codes.push('Escape')
  } else if (chord.key === 'Backspace') {
    codes.push('Backspace')
  }
  return codes
}
