/**
 * ZLE-inspired word boundary helpers.
 * Word characters are alphanumeric plus '_' and '-' (matching typical macOS/zsh navigation).
 */
const WORD_CHAR_RE = /[A-Za-z0-9_]/

export function findBackwardWordStart(input: string, cursor: number): number {
  let pos = Math.max(0, Math.min(cursor, input.length))
  while (pos > 0 && !WORD_CHAR_RE.test(input[pos - 1])) {
    pos--
  }
  while (pos > 0 && WORD_CHAR_RE.test(input[pos - 1])) {
    pos--
  }
  return pos
}

export function findForwardWordEnd(input: string, cursor: number): number {
  let pos = Math.max(0, Math.min(cursor, input.length))
  while (pos < input.length && !WORD_CHAR_RE.test(input[pos])) {
    pos++
  }
  while (pos < input.length && WORD_CHAR_RE.test(input[pos])) {
    pos++
  }
  return pos
}

export function findBackwardKillWordStart(input: string, cursor: number): number {
  let pos = Math.max(0, Math.min(cursor, input.length))
  while (pos > 0 && /\s/.test(input[pos - 1])) {
    pos--
  }
  while (pos > 0 && !/\s/.test(input[pos - 1]) && WORD_CHAR_RE.test(input[pos - 1])) {
    pos--
  }
  // If we landed on punctuation right next to cursor (e.g. --flag), delete at least one non-space char
  if (pos === cursor && pos > 0) {
    while (pos > 0 && !/\s/.test(input[pos - 1])) {
      pos--
    }
  }
  return pos
}

export function transposeAtCursor(
  input: string,
  cursor: number,
): { input: string; cursor: number } {
  if (input.length < 2 || cursor === 0) {
    return { input, cursor }
  }

  const chars = input.split('')

  // At end of line or right after a word (on whitespace), swap the last two chars before cursor
  if (cursor >= input.length || /\s/.test(input[cursor])) {
    if (cursor < 2) return { input, cursor }
    const tmp = chars[cursor - 2]
    chars[cursor - 2] = chars[cursor - 1]
    chars[cursor - 1] = tmp
    return { input: chars.join(''), cursor }
  }

  const tmp = chars[cursor - 1]
  chars[cursor - 1] = chars[cursor]
  chars[cursor] = tmp

  return {
    input: chars.join(''),
    cursor: Math.min(input.length, cursor + 1),
  }
}
