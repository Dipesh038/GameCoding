import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  KeyCombo,
  KeyMappingProfileId,
  KeyboardPlatform,
  SettingsState,
} from '../types'
import { audioEngine } from '../utils/audioEngine'

interface SettingsActions {
  setPlatform: (platform: KeyboardPlatform) => void
  setActiveProfile: (profile: KeyMappingProfileId) => void
  setCustomMapping: (shortcutId: string, combo: KeyCombo) => void
  setBulkCustomMappings: (mappings: Record<string, KeyCombo>) => void
  resetCustomMappings: () => void
  setCapturePaused: (paused: boolean) => void
  setVolume: (
    channel: 'masterVolume' | 'keyboardVolume' | 'sfxVolume' | 'musicVolume',
    value: number,
  ) => void
  toggleMute: () => void
  setReducedMotion: (val: boolean) => void
  setHighContrast: (val: boolean) => void
  setShow3D: (val: boolean) => void
  setShowKeyHints: (val: boolean) => void
  resetAllSettings: () => void
}

const detectDefaultPlatform = (): KeyboardPlatform => {
  if (typeof navigator !== 'undefined' && /Win|Linux/i.test(navigator.platform)) {
    return 'windows'
  }
  return 'macos'
}

const INITIAL_SETTINGS: SettingsState = {
  platform: detectDefaultPlatform(),
  activeProfile: 'macos-zsh',
  customMappings: {},
  capturePaused: false,
  masterVolume: 0.75,
  keyboardVolume: 0.7,
  sfxVolume: 0.8,
  musicVolume: 0.0,
  muted: false,
  reducedMotion: false,
  highContrast: false,
  show3D: true,
  showKeyHints: true,
}

export const useSettingsStore = create<SettingsState & SettingsActions>()(
  persist(
    (set, get) => ({
      ...INITIAL_SETTINGS,

      setPlatform: (platform) => set({ platform }),
      setActiveProfile: (activeProfile) => set({ activeProfile }),
      setCustomMapping: (shortcutId, combo) =>
        set((state) => ({
          activeProfile: 'custom',
          customMappings: { ...state.customMappings, [shortcutId]: combo },
        })),
      setBulkCustomMappings: (mappings) =>
        set({ activeProfile: 'custom', customMappings: mappings }),
      resetCustomMappings: () =>
        set({ customMappings: {}, activeProfile: 'macos-zsh' }),
      setCapturePaused: (capturePaused) => set({ capturePaused }),
      setVolume: (channel, value) => {
        const clamped = Math.max(0, Math.min(1, value))
        set({ [channel]: clamped })
        const next = get()
        audioEngine.updateAmbientMusic(
          !next.muted && next.musicVolume > 0.01,
          next.masterVolume * next.musicVolume,
        )
      },
      toggleMute: () => {
        set((s) => {
          const muted = !s.muted
          audioEngine.updateAmbientMusic(
            !muted && s.musicVolume > 0.01,
            s.masterVolume * s.musicVolume,
          )
          return { muted }
        })
      },
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setHighContrast: (highContrast) => set({ highContrast }),
      setShow3D: (show3D) => set({ show3D }),
      setShowKeyHints: (showKeyHints) => set({ showKeyHints }),
      resetAllSettings: () => set({ ...INITIAL_SETTINGS }),
    }),
    {
      name: 'terminal-quest-settings-v1',
    },
  ),
)
