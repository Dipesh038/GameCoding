import {
  KeyChord,
  KeyCombo,
  KeyMappingProfileId,
  KeyboardPlatform,
  ShortcutDefinition,
  TerminalState,
} from '../../types'
import { DEFAULT_PROFILES, SHORTCUTS } from '../../data/shortcuts'
import { chordsMatch, findMappingConflicts } from './shortcutValidator'
import { formatChordDisplay } from './keyNormalizer'

export function getEffectiveMappings(
  profileId: KeyMappingProfileId,
  customMappings: Record<string, KeyCombo>,
): Record<string, KeyCombo> {
  const base = DEFAULT_PROFILES[profileId]?.mappings ?? DEFAULT_PROFILES['macos-zsh'].mappings
  if (profileId === 'custom') {
    return { ...base, ...customMappings }
  }
  return { ...base, ...customMappings }
}

export interface MatchResult {
  matchedShortcut: ShortcutDefinition | null
  sequencePending: boolean
  pendingPrefixDisplay?: string
}

/**
 * Resolves a pressed KeyChord against active mappings, supporting both
 * single-step shortcuts and 2-step sequences (e.g. Ctrl+Space -> Option+B).
 */
export function matchShortcutChord(
  chord: KeyChord,
  previousChord: KeyChord | null,
  mappings: Record<string, KeyCombo>,
  terminalState?: TerminalState,
): MatchResult {
  // First check 2-step sequence matches if we have a previous chord
  if (previousChord) {
    for (const shortcut of SHORTCUTS) {
      if (shortcut.kind === 'shell-command') continue
      const combo = mappings[shortcut.id] ?? shortcut.defaultCombo
      if (
        combo.steps.length === 2 &&
        chordsMatch(combo.steps[0], previousChord) &&
        chordsMatch(combo.steps[1], chord)
      ) {
        return { matchedShortcut: shortcut, sequencePending: false }
      }
    }
  }

  // Next check single-step matches
  const candidates: ShortcutDefinition[] = []
  for (const shortcut of SHORTCUTS) {
    if (shortcut.kind === 'shell-command') continue
    const combo = mappings[shortcut.id] ?? shortcut.defaultCombo
    if (combo.steps.length === 1 && chordsMatch(combo.steps[0], chord)) {
      candidates.push(shortcut)
    }
  }

  let matched: ShortcutDefinition | null = null
  if (candidates.length === 1) {
    matched = candidates[0]
  } else if (candidates.length > 1) {
    // Disambiguate Ctrl+D between delete-char-under (non-empty input) and send-eof (empty input)
    const hasInput = terminalState ? terminalState.input.length > 0 && terminalState.cursor < terminalState.input.length : false
    const delCandidate = candidates.find((c) => c.id === 'ctrl-d-delete')
    const eofCandidate = candidates.find((c) => c.id === 'ctrl-d-eof')
    if (delCandidate && eofCandidate) {
      matched = hasInput ? delCandidate : eofCandidate
    } else {
      matched = candidates[0]
    }
  }

  // Check whether this chord starts any 2-step sequence
  const startsSequence = SHORTCUTS.some((s) => {
    const combo = mappings[s.id] ?? s.defaultCombo
    return combo.steps.length === 2 && chordsMatch(combo.steps[0], chord)
  })

  return {
    matchedShortcut: matched,
    sequencePending: startsSequence,
    pendingPrefixDisplay: startsSequence ? formatChordDisplay(chord) : undefined,
  }
}

export function buildComboFromChords(
  steps: KeyChord[],
  platform: KeyboardPlatform = 'macos',
): KeyCombo {
  return {
    steps,
    display: steps.map((s) => formatChordDisplay(s, platform)).join(' → '),
  }
}

export function exportMappingsToJson(
  profileId: KeyMappingProfileId,
  mappings: Record<string, KeyCombo>,
): string {
  return JSON.stringify(
    {
      version: 1,
      app: 'TERMINAL QUEST',
      profile: profileId,
      exportedAt: new Date().toISOString(),
      mappings,
    },
    null,
    2,
  )
}

export function importMappingsFromJson(jsonStr: string): {
  mappings: Record<string, KeyCombo>
  conflicts: Array<{ a: string; b: string; display: string }>
} {
  const parsed = JSON.parse(jsonStr) as { mappings?: Record<string, KeyCombo> }
  if (!parsed || typeof parsed.mappings !== 'object' || !parsed.mappings) {
    throw new Error('Invalid mapping JSON: missing "mappings" object.')
  }
  const validated: Record<string, KeyCombo> = {}
  for (const [id, combo] of Object.entries(parsed.mappings)) {
    if (
      combo &&
      Array.isArray(combo.steps) &&
      combo.steps.length > 0 &&
      typeof combo.display === 'string'
    ) {
      validated[id] = combo
    }
  }
  const conflicts = findMappingConflicts(validated)
  return { mappings: validated, conflicts }
}
