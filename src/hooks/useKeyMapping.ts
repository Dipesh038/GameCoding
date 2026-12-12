import { useMemo } from 'react'
import { useSettingsStore } from '../stores/settingsStore'
import { getEffectiveMappings } from '../features/keyboard/keyMapper'
import { findMappingConflicts } from '../features/keyboard/shortcutValidator'

export function useKeyMapping() {
  const activeProfile = useSettingsStore((s) => s.activeProfile)
  const customMappings = useSettingsStore((s) => s.customMappings)
  const platform = useSettingsStore((s) => s.platform)
  const setActiveProfile = useSettingsStore((s) => s.setActiveProfile)
  const setCustomMapping = useSettingsStore((s) => s.setCustomMapping)
  const setBulkCustomMappings = useSettingsStore((s) => s.setBulkCustomMappings)
  const resetCustomMappings = useSettingsStore((s) => s.resetCustomMappings)

  const mappings = useMemo(
    () => getEffectiveMappings(activeProfile, customMappings),
    [activeProfile, customMappings],
  )

  const conflicts = useMemo(() => findMappingConflicts(mappings), [mappings])

  return {
    platform,
    activeProfile,
    customMappings,
    mappings,
    conflicts,
    setActiveProfile,
    setCustomMapping,
    setBulkCustomMappings,
    resetCustomMappings,
  }
}
