import { KeyChord, KeyCombo, KeyboardPlatform } from '../../types'
import { formatChordDisplay } from './keyNormalizer'

export function chordsMatch(a: KeyChord, b: KeyChord): boolean {
  const keyMatch = a.key.toLowerCase() === b.key.toLowerCase()
  const ctrlMatch = Boolean(a.ctrl) === Boolean(b.ctrl)
  const altMatch = Boolean(a.alt) === Boolean(b.alt)
  const shiftMatch = Boolean(a.shift) === Boolean(b.shift)
  const metaMatch = Boolean(a.meta) === Boolean(b.meta)
  return keyMatch && ctrlMatch && altMatch && shiftMatch && metaMatch
}

export function combosMatch(a: KeyCombo, b: KeyCombo): boolean {
  if (a.steps.length !== b.steps.length) return false
  return a.steps.every((step, idx) => chordsMatch(step, b.steps[idx]))
}

export function explainMismatch(
  pressed: KeyChord,
  expected: KeyChord,
  platform: KeyboardPlatform = 'macos',
): string {
  const altName = platform === 'macos' ? 'Option' : 'Alt'
  const pressedStr = formatChordDisplay(pressed, platform)
  const expectedStr = formatChordDisplay(expected, platform)

  if (Boolean(expected.ctrl) && !pressed.ctrl) {
    return `Pressed ${pressedStr}, but ${expectedStr} requires holding Ctrl.`
  }
  if (Boolean(expected.alt) && !pressed.alt) {
    return `Pressed ${pressedStr}, but ${expectedStr} requires holding ${altName}.`
  }
  if (!expected.ctrl && pressed.ctrl) {
    return `Pressed ${pressedStr}, which includes Ctrl — expected ${expectedStr}.`
  }
  if (!expected.alt && pressed.alt) {
    return `Pressed ${pressedStr}, which includes ${altName} — expected ${expectedStr}.`
  }
  if (pressed.meta && !expected.meta) {
    return `Pressed ${pressedStr} using ${platform === 'macos' ? 'Cmd' : 'Win'} instead of Ctrl/${altName}. Expected ${expectedStr}.`
  }
  return `Pressed ${pressedStr} — expected ${expectedStr}.`
}

export function findMappingConflicts(
  mappings: Record<string, KeyCombo>,
  shortcutIdsToCheck?: string[],
): Array<{ a: string; b: string; display: string }> {
  const conflicts: Array<{ a: string; b: string; display: string }> = []
  const keys = shortcutIdsToCheck ?? Object.keys(mappings)

  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const idA = keys[i]
      const idB = keys[j]
      const comboA = mappings[idA]
      const comboB = mappings[idB]
      if (!comboA || !comboB) continue
      // Note: ctrl-d-delete and ctrl-d-eof intentionally share Ctrl+D in different line contexts,
      // and Enter-based shell commands share Enter. Exclude intentional context-shared pairs.
      if (
        (idA === 'ctrl-d-delete' && idB === 'ctrl-d-eof') ||
        (idA === 'ctrl-d-eof' && idB === 'ctrl-d-delete') ||
        (idA.startsWith('cmd-') && idB.startsWith('cmd-'))
      ) {
        continue
      }
      if (combosMatch(comboA, comboB)) {
        conflicts.push({ a: idA, b: idB, display: comboA.display })
      }
    }
  }
  return conflicts
}
