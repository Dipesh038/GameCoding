import { NormalizedKeyEvent } from '../../types'

// Shortcuts the browser would normally steal (e.g., Ctrl+W closes tab on Win,
// Ctrl+R reloads on Win, Ctrl+N opens window, Ctrl+T opens tab, Ctrl+L focuses address bar)
const INTERCEPTED_CTRL_KEYS = new Set([
  'a', 'b', 'c', 'd', 'e', 'f', 'h', 'k', 'l',
  'n', 'p', 'q', 'r', 's', 't', 'u', 'w', 'y', 'z',
  'space',
])

const INTERCEPTED_ALT_KEYS = new Set(['b', 'f', 'd'])

/**
 * Determines whether the game should call preventDefault() when actively capturing.
 * Avoids blocking Cmd+Q/Cmd+R/Cmd+Tab OS/browser shortcuts on macOS unless mapped.
 */
export function shouldPreventBrowserDefault(
  normalized: NormalizedKeyEvent,
  isCapturing: boolean,
): boolean {
  if (!isCapturing) return false
  if (normalized.isModifierOnly) return false

  // Never hijack macOS Cmd+R/Cmd+W/Cmd+T/Cmd+Q/Cmd+Tab unless explicitly needed
  if (normalized.modifiers.meta) {
    return false
  }

  const key = normalized.normalizedKey.toLowerCase()

  if (normalized.modifiers.ctrl && INTERCEPTED_CTRL_KEYS.has(key)) {
    return true
  }

  if (normalized.modifiers.alt && INTERCEPTED_ALT_KEYS.has(key)) {
    return true
  }

  if (
    key === 'space' ||
    key === 'tab' ||
    key === 'backspace' ||
    key === 'enter' ||
    key.startsWith('arrow')
  ) {
    return true
  }

  return false
}
