import { KeyboardPlatform, PhysicalKeySpec } from '../types'

// Total width per row = 15u for clean rectangular mechanical layout
export const MAC_KEYBOARD_ROWS: PhysicalKeySpec[][] = [
  // Row 0: Number row (15u)
  [
    { id: 'Escape', code: 'Escape', label: 'esc', width: 1, row: 0, accentColor: 'amber' },
    { id: 'Digit1', code: 'Digit1', label: '1', subLabel: '!', width: 1, row: 0 },
    { id: 'Digit2', code: 'Digit2', label: '2', subLabel: '@', width: 1, row: 0 },
    { id: 'Digit3', code: 'Digit3', label: '3', subLabel: '#', width: 1, row: 0 },
    { id: 'Digit4', code: 'Digit4', label: '4', subLabel: '$', width: 1, row: 0 },
    { id: 'Digit5', code: 'Digit5', label: '5', subLabel: '%', width: 1, row: 0 },
    { id: 'Digit6', code: 'Digit6', label: '6', subLabel: '^', width: 1, row: 0 },
    { id: 'Digit7', code: 'Digit7', label: '7', subLabel: '&', width: 1, row: 0 },
    { id: 'Digit8', code: 'Digit8', label: '8', subLabel: '*', width: 1, row: 0 },
    { id: 'Digit9', code: 'Digit9', label: '9', subLabel: '(', width: 1, row: 0 },
    { id: 'Digit0', code: 'Digit0', label: '0', subLabel: ')', width: 1, row: 0 },
    { id: 'Minus', code: 'Minus', label: '-', subLabel: '_', width: 1, row: 0 },
    { id: 'Equal', code: 'Equal', label: '=', subLabel: '+', width: 1, row: 0 },
    { id: 'Backspace', code: 'Backspace', label: 'delete', width: 2, row: 0, accentColor: 'purple' },
  ],
  // Row 1: QWERTY row (15u)
  [
    { id: 'Tab', code: 'Tab', label: 'tab', width: 1.5, row: 1, accentColor: 'purple' },
    { id: 'KeyQ', code: 'KeyQ', label: 'Q', width: 1, row: 1 },
    { id: 'KeyW', code: 'KeyW', label: 'W', width: 1, row: 1 },
    { id: 'KeyE', code: 'KeyE', label: 'E', width: 1, row: 1 },
    { id: 'KeyR', code: 'KeyR', label: 'R', width: 1, row: 1 },
    { id: 'KeyT', code: 'KeyT', label: 'T', width: 1, row: 1 },
    { id: 'KeyY', code: 'KeyY', label: 'Y', width: 1, row: 1 },
    { id: 'KeyU', code: 'KeyU', label: 'U', width: 1, row: 1 },
    { id: 'KeyI', code: 'KeyI', label: 'I', width: 1, row: 1 },
    { id: 'KeyO', code: 'KeyO', label: 'O', width: 1, row: 1 },
    { id: 'KeyP', code: 'KeyP', label: 'P', width: 1, row: 1 },
    { id: 'BracketLeft', code: 'BracketLeft', label: '[', subLabel: '{', width: 1, row: 1 },
    { id: 'BracketRight', code: 'BracketRight', label: ']', subLabel: '}', width: 1, row: 1 },
    { id: 'Backslash', code: 'Backslash', label: '\\', subLabel: '|', width: 1.5, row: 1 },
  ],
  // Row 2: ASDF row (15u)
  [
    { id: 'CapsLock', code: 'CapsLock', label: 'caps', width: 1.75, row: 2, accentColor: 'purple' },
    { id: 'KeyA', code: 'KeyA', label: 'A', width: 1, row: 2 },
    { id: 'KeyS', code: 'KeyS', label: 'S', width: 1, row: 2 },
    { id: 'KeyD', code: 'KeyD', label: 'D', width: 1, row: 2 },
    { id: 'KeyF', code: 'KeyF', label: 'F', width: 1, row: 2 },
    { id: 'KeyG', code: 'KeyG', label: 'G', width: 1, row: 2 },
    { id: 'KeyH', code: 'KeyH', label: 'H', width: 1, row: 2 },
    { id: 'KeyJ', code: 'KeyJ', label: 'J', width: 1, row: 2 },
    { id: 'KeyK', code: 'KeyK', label: 'K', width: 1, row: 2 },
    { id: 'KeyL', code: 'KeyL', label: 'L', width: 1, row: 2 },
    { id: 'Semicolon', code: 'Semicolon', label: ';', subLabel: ':', width: 1, row: 2 },
    { id: 'Quote', code: 'Quote', label: "'", subLabel: '"', width: 1, row: 2 },
    { id: 'Enter', code: 'Enter', label: 'return', width: 2.25, row: 2, accentColor: 'emerald' },
  ],
  // Row 3: ZXCV row (15u)
  [
    { id: 'ShiftLeft', code: 'ShiftLeft', label: 'shift', width: 2.25, row: 3, isModifier: true, modifierType: 'shift', accentColor: 'purple' },
    { id: 'KeyZ', code: 'KeyZ', label: 'Z', width: 1, row: 3 },
    { id: 'KeyX', code: 'KeyX', label: 'X', width: 1, row: 3 },
    { id: 'KeyC', code: 'KeyC', label: 'C', width: 1, row: 3 },
    { id: 'KeyV', code: 'KeyV', label: 'V', width: 1, row: 3 },
    { id: 'KeyB', code: 'KeyB', label: 'B', width: 1, row: 3 },
    { id: 'KeyN', code: 'KeyN', label: 'N', width: 1, row: 3 },
    { id: 'KeyM', code: 'KeyM', label: 'M', width: 1, row: 3 },
    { id: 'Comma', code: 'Comma', label: ',', subLabel: '<', width: 1, row: 3 },
    { id: 'Period', code: 'Period', label: '.', subLabel: '>', width: 1, row: 3 },
    { id: 'Slash', code: 'Slash', label: '/', subLabel: '?', width: 1, row: 3 },
    { id: 'ArrowUp', code: 'ArrowUp', label: '↑', width: 1, row: 3, accentColor: 'cyan' },
    { id: 'ShiftRight', code: 'ShiftRight', label: 'shift', width: 1.75, row: 3, isModifier: true, modifierType: 'shift', accentColor: 'purple' },
  ],
  // Row 4: Modifier + Spacebar row (15u)
  [
    { id: 'ControlLeft', code: 'ControlLeft', label: 'ctrl', subLabel: '⌃', width: 1.5, row: 4, isModifier: true, modifierType: 'ctrl', accentColor: 'cyan' },
    { id: 'AltLeft', code: 'AltLeft', label: 'option', subLabel: '⌥', width: 1.25, row: 4, isModifier: true, modifierType: 'alt', accentColor: 'cyan' },
    { id: 'MetaLeft', code: 'MetaLeft', label: 'cmd', subLabel: '⌘', width: 1.5, row: 4, isModifier: true, modifierType: 'meta', accentColor: 'purple' },
    { id: 'Space', code: 'Space', label: 'space', width: 5.5, row: 4, accentColor: 'cyan' },
    { id: 'MetaRight', code: 'MetaRight', label: 'cmd', subLabel: '⌘', width: 1.25, row: 4, isModifier: true, modifierType: 'meta', accentColor: 'purple' },
    { id: 'AltRight', code: 'AltRight', label: 'option', subLabel: '⌥', width: 1, row: 4, isModifier: true, modifierType: 'alt', accentColor: 'cyan' },
    { id: 'ArrowLeft', code: 'ArrowLeft', label: '←', width: 1, row: 4, accentColor: 'cyan' },
    { id: 'ArrowDown', code: 'ArrowDown', label: '↓', width: 1, row: 4, accentColor: 'cyan' },
    { id: 'ArrowRight', code: 'ArrowRight', label: '→', width: 1, row: 4, accentColor: 'cyan' },
  ],
]

export function getKeyboardRows(platform: KeyboardPlatform): PhysicalKeySpec[][] {
  if (platform === 'macos') return MAC_KEYBOARD_ROWS
  return MAC_KEYBOARD_ROWS.map((row) =>
    row.map((key) => {
      if (key.modifierType === 'alt') {
        return { ...key, label: 'alt', subLabel: 'Alt' }
      }
      if (key.modifierType === 'meta') {
        return { ...key, label: 'win', subLabel: '⊞' }
      }
      if (key.code === 'Enter') {
        return { ...key, label: 'enter' }
      }
      if (key.code === 'Backspace') {
        return { ...key, label: 'backspace' }
      }
      return key
    }),
  )
}

export const ALL_KEYBOARD_KEYS: PhysicalKeySpec[] = MAC_KEYBOARD_ROWS.flat()
