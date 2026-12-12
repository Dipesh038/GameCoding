import React, { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Radio,
  RotateCcw,
  Upload,
} from 'lucide-react'
import { DEFAULT_PROFILES, SHORTCUTS } from '../data/shortcuts'
import { KeyMappingProfileId } from '../types'
import { useKeyMapping } from '../hooks/useKeyMapping'
import { useGameStore } from '../stores/gameStore'
import { normalizeKeyboardEvent } from '../features/keyboard/keyNormalizer'
import {
  buildComboFromChords,
  exportMappingsToJson,
  importMappingsFromJson,
} from '../features/keyboard/keyMapper'
import { ShortcutBadge } from '../components/ShortcutDisplay/ShortcutBadge'

export function KeyMappingPage() {
  const {
    platform,
    activeProfile,
    mappings,
    conflicts,
    setActiveProfile,
    setCustomMapping,
    setBulkCustomMappings,
    resetCustomMappings,
  } = useKeyMapping()
  const learnedShortcuts = useGameStore((s) => s.learnedShortcuts)
  const shortcutStats = useGameStore((s) => s.shortcutStats)

  const [recordingId, setRecordingId] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (!recordingId) return
    const handleCapture = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopPropagation()
      const norm = normalizeKeyboardEvent(e, platform)
      if (norm.isModifierOnly) return
      if (norm.normalizedKey === 'Escape' && !norm.modifiers.ctrl && !norm.modifiers.alt) {
        setRecordingId(null)
        setStatusMsg('Cancelled key recording.')
        return
      }
      const combo = buildComboFromChords([norm.chord], platform)
      setCustomMapping(recordingId, combo)
      setRecordingId(null)
      setErrorMsg(null)
      setStatusMsg(`Remapped "${recordingId}" to ${combo.display} (Custom Profile).`)
    }
    window.addEventListener('keydown', handleCapture, { capture: true })
    return () => window.removeEventListener('keydown', handleCapture, { capture: true })
  }, [recordingId, platform, setCustomMapping])

  const handleExport = () => {
    const json = exportMappingsToJson(activeProfile, mappings)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `terminal-quest-keymap-${activeProfile}.json`
    a.click()
    URL.revokeObjectURL(url)
    setStatusMsg('Exported current key mappings as JSON.')
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const result = importMappingsFromJson(String(reader.result ?? ''))
        setBulkCustomMappings(result.mappings)
        setErrorMsg(null)
        setStatusMsg(
          result.conflicts.length > 0
            ? `Imported mappings with ${result.conflicts.length} conflict(s) detected.`
            : 'Imported custom key mappings cleanly.',
        )
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to parse JSON.')
      }
    }
    reader.readAsText(file)
  }

  const configurableShortcuts = SHORTCUTS.filter((s) => s.kind !== 'shell-command')

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
            Key Mapping &amp; ZLE Profiles
          </h1>
          <p className="text-sm text-slate-400">
            Switch between macOS Terminal + zsh, Emacs, Vi, or record custom shortcuts.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-950/50 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/60"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-purple-500/35 bg-purple-950/50 px-3.5 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-900/60 cursor-pointer">
            <Upload className="h-3.5 w-3.5" /> Import JSON
            <input
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              resetCustomMappings()
              setStatusMsg('Restored default macOS Terminal + zsh mappings.')
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-rose-400/50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restore Defaults
          </button>
        </div>
      </div>

      {/* Profile Selector */}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {(Object.keys(DEFAULT_PROFILES) as KeyMappingProfileId[]).map((pid) => {
          const prof = DEFAULT_PROFILES[pid]
          const active = activeProfile === pid
          return (
            <button
              key={pid}
              type="button"
              onClick={() => {
                setActiveProfile(pid)
                setStatusMsg(`Switched active profile to ${prof.name}.`)
              }}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? 'glass-panel-bright border-cyan-400 text-white'
                  : 'glass-panel border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="text-sm font-bold text-cyan-300">{prof.name}</div>
              <p className="mt-1 text-xs text-slate-400">{prof.description}</p>
            </button>
          )
        })}
      </div>

      {/* Alerts */}
      {conflicts.length > 0 && (
        <div className="rounded-xl border border-amber-400/50 bg-amber-950/40 p-4 text-xs text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>Mapping Conflict Detected:</strong>{' '}
            {conflicts.map((c) => `${c.a} and ${c.b} both use ${c.display}`).join('; ')}
          </div>
        </div>
      )}

      {statusMsg && (
        <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/40 px-4 py-2.5 text-xs font-mono text-cyan-200">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-rose-500/45 bg-rose-950/40 px-4 py-2.5 text-xs font-mono text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Mapping Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/80 text-slate-400 uppercase font-mono">
              <tr>
                <th className="px-4 py-3">Shortcut &amp; Explanation</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-4 py-3">Default</th>
                <th className="px-4 py-3">Current Mapping</th>
                <th className="px-4 py-3">Practice Status</th>
                <th className="px-4 py-3 text-right">Remap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {configurableShortcuts.map((s) => {
                const current = mappings[s.id] ?? s.defaultCombo
                const stat = shortcutStats[s.id]
                const practiced = learnedShortcuts.includes(s.id) || (stat?.successes ?? 0) > 0
                const isRecording = recordingId === s.id

                return (
                  <tr key={s.id} className="hover:bg-slate-900/40">
                    <td className="px-4 py-3 max-w-md">
                      <div className="font-semibold text-sm text-white">{s.name}</div>
                      <div className="text-cyan-300 font-medium">{s.action}</div>
                      <div className="text-slate-400 mt-0.5">{s.description}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono capitalize text-slate-300">
                        {s.difficulty}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <ShortcutBadge comboDisplay={s.defaultCombo.display} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      <ShortcutBadge
                        comboDisplay={current.display}
                        size="sm"
                        variant={
                          current.display !== s.defaultCombo.display ? 'purple' : 'cyan'
                        }
                      />
                    </td>
                    <td className="px-4 py-3">
                      {practiced ? (
                        <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Practiced (
                          {stat?.successes ?? 1})
                        </span>
                      ) : (
                        <span className="text-slate-500">Not yet practiced</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setRecordingId(isRecording ? null : s.id)
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          isRecording
                            ? 'bg-rose-500 text-white animate-pulse'
                            : 'border border-cyan-500/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                        }`}
                      >
                        <Radio className="h-3.5 w-3.5" />
                        <span>{isRecording ? 'Press Keys... (Esc cancel)' : 'Record'}</span>
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
