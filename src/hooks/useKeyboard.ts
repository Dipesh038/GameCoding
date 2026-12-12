import { useCallback, useEffect, useRef, useState } from 'react'
import {
  KeyChord,
  ModifiersState,
  NormalizedKeyEvent,
  ShortcutDefinition,
  TerminalState,
} from '../types'
import { normalizeKeyboardEvent } from '../features/keyboard/keyNormalizer'
import { shouldPreventBrowserDefault } from '../features/keyboard/keyboardListener'
import { matchShortcutChord } from '../features/keyboard/keyMapper'
import { useKeyMapping } from './useKeyMapping'
import { useSettingsStore } from '../stores/settingsStore'
import { audioEngine } from '../utils/audioEngine'

export interface UseKeyboardOptions {
  enabled: boolean
  terminalState?: TerminalState
  allowTyping?: boolean
  onShortcut?: (shortcut: ShortcutDefinition, event: NormalizedKeyEvent) => void
  onTextKey?: (key: string, event: NormalizedKeyEvent) => void
  onUnmatchedModifierCombo?: (event: NormalizedKeyEvent) => void
  onAnyKey?: (event: NormalizedKeyEvent) => void
  onSequencePending?: (prefixDisplay: string | null) => void
}

const EMPTY_MODIFIERS: ModifiersState = {
  ctrl: false,
  alt: false,
  shift: false,
  meta: false,
}

export function useKeyboard(options: UseKeyboardOptions) {
  const {
    enabled,
    terminalState,
    allowTyping = true,
    onShortcut,
    onTextKey,
    onUnmatchedModifierCombo,
    onAnyKey,
    onSequencePending,
  } = options

  const { platform, mappings } = useKeyMapping()
  const capturePaused = useSettingsStore((s) => s.capturePaused)
  const muted = useSettingsStore((s) => s.muted)
  const masterVolume = useSettingsStore((s) => s.masterVolume)
  const keyboardVolume = useSettingsStore((s) => s.keyboardVolume)

  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set())
  const [modifiers, setModifiers] = useState<ModifiersState>(EMPTY_MODIFIERS)
  const [lastEvent, setLastEvent] = useState<NormalizedKeyEvent | null>(null)
  const [pendingPrefix, setPendingPrefix] = useState<string | null>(null)

  const previousChordRef = useRef<KeyChord | null>(null)
  const sequenceTimerRef = useRef<number | null>(null)

  const clearSequence = useCallback(() => {
    previousChordRef.current = null
    setPendingPrefix(null)
    onSequencePending?.(null)
    if (sequenceTimerRef.current) {
      window.clearTimeout(sequenceTimerRef.current)
      sequenceTimerRef.current = null
    }
  }, [onSequencePending])

  const releaseAll = useCallback(() => {
    setPressedCodes(new Set())
    setModifiers(EMPTY_MODIFIERS)
  }, [])

  useEffect(() => {
    const isCapturing = enabled && !capturePaused

    const handleKeyDown = (e: KeyboardEvent) => {
      // Do not hijack input inside regular form inputs/textareas unless it's explicitly disabled
      const target = e.target as HTMLElement | null
      const tagName = target?.tagName?.toLowerCase()
      const isFormControl =
        tagName === 'input' || tagName === 'textarea' || tagName === 'select'
      if (isFormControl && !target?.dataset.terminalCapture) {
        return
      }

      const normalized = normalizeKeyboardEvent(e, platform)

      if (shouldPreventBrowserDefault(normalized, isCapturing)) {
        e.preventDefault()
      }

      // Update live physical key visual state even if repeat is true, but ignore repeat for sound/triggers
      const capsLockOn =
        typeof e.getModifierState === 'function' && e.getModifierState('CapsLock')
      if (e.code || capsLockOn) {
        setPressedCodes((prev) => {
          const next = new Set(prev)
          if (e.code) next.add(e.code)
          if (capsLockOn) {
            next.add('CapsLock')
          } else if (e.code === 'CapsLock') {
            next.delete('CapsLock')
          }
          return next
        })
      }
      setModifiers(normalized.modifiers)
      setLastEvent(normalized)

      if (e.repeat) return

      if (!muted && isCapturing) {
        audioEngine.playKeyClick(masterVolume * keyboardVolume)
      }

      onAnyKey?.(normalized)

      if (!isCapturing || normalized.isModifierOnly) return

      const match = matchShortcutChord(
        normalized.chord,
        previousChordRef.current,
        mappings,
        terminalState,
      )

      if (match.matchedShortcut) {
        onShortcut?.(match.matchedShortcut, normalized)
      }

      if (match.sequencePending) {
        previousChordRef.current = normalized.chord
        const prefix = match.pendingPrefixDisplay ?? normalized.displayLabel
        setPendingPrefix(prefix)
        onSequencePending?.(prefix)
        if (sequenceTimerRef.current) window.clearTimeout(sequenceTimerRef.current)
        sequenceTimerRef.current = window.setTimeout(() => {
          clearSequence()
        }, 4500)
      } else {
        clearSequence()
        if (!match.matchedShortcut) {
          if (
            allowTyping &&
            !normalized.modifiers.ctrl &&
            !normalized.modifiers.meta &&
            !normalized.modifiers.alt
          ) {
            onTextKey?.(normalized.normalizedKey, normalized)
          } else if (
            normalized.modifiers.ctrl ||
            normalized.modifiers.meta ||
            normalized.modifiers.alt
          ) {
            onUnmatchedModifierCombo?.(normalized)
          }
        }
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      const capsLockOn =
        typeof e.getModifierState === 'function' && e.getModifierState('CapsLock')
      if (e.code) {
        setPressedCodes((prev) => {
          const next = new Set(prev)
          if (e.code === 'CapsLock' && capsLockOn) {
            next.add('CapsLock')
          } else {
            next.delete(e.code)
          }
          return next
        })
      }
      setModifiers({
        ctrl: Boolean(e.ctrlKey),
        alt: Boolean(e.altKey),
        shift: Boolean(e.shiftKey),
        meta: Boolean(e.metaKey),
      })
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', releaseAll)
    document.addEventListener('visibilitychange', releaseAll)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', releaseAll)
      document.removeEventListener('visibilitychange', releaseAll)
    }
  }, [
    enabled,
    capturePaused,
    platform,
    mappings,
    terminalState,
    allowTyping,
    muted,
    masterVolume,
    keyboardVolume,
    onShortcut,
    onTextKey,
    onUnmatchedModifierCombo,
    onAnyKey,
    clearSequence,
    releaseAll,
  ])

  return {
    pressedCodes,
    modifiers,
    lastEvent,
    pendingPrefix,
    clearSequence,
  }
}
