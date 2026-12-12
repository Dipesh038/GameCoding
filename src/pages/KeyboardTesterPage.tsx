import { useState } from 'react'
import { CheckCircle2, Keyboard, Pause, Play, XCircle } from 'lucide-react'
import { useKeyboard } from '../hooks/useKeyboard'
import { useSettingsStore } from '../stores/settingsStore'
import { Keyboard3DCanvas } from '../components/Keyboard3D/Keyboard3DCanvas'
import { NormalizedKeyEvent } from '../types'

export function KeyboardTesterPage() {
  const platform = useSettingsStore((s) => s.platform)
  const capturePaused = useSettingsStore((s) => s.capturePaused)
  const setCapturePaused = useSettingsStore((s) => s.setCapturePaused)

  const [history, setHistory] = useState<NormalizedKeyEvent[]>([])

  const { pressedCodes, modifiers, lastEvent } = useKeyboard({
    enabled: true,
    allowTyping: false,
    onAnyKey: (ev) => {
      setHistory((prev) => [ev, ...prev].slice(0, 10))
    },
  })

  return (
    <div className="space-y-5 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
            Keyboard Tester &amp; Signal Inspector
          </h1>
          <p className="text-sm text-slate-400">
            Press any physical key or modifier combination to inspect browser{' '}
            <code>KeyboardEvent.key</code>, <code>code</code>, and modifier flags.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCapturePaused(!capturePaused)}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
            capturePaused
              ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
              : 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
          }`}
        >
          {capturePaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          <span>{capturePaused ? 'Capture Paused (Resume)' : 'Pause Capture'}</span>
        </button>
      </div>

      {/* Live Key Inspector Readout */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="glass-panel-bright rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Key Name (logical)
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-cyan-300 truncate">
            {lastEvent ? lastEvent.rawKey === ' ' ? 'Space' : lastEvent.rawKey : '—'}
          </div>
          <div className="mt-0.5 text-[11px] font-mono text-slate-400">
            Normalized: {lastEvent?.normalizedKey ?? '—'}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Physical Key Code
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-white truncate">
            {lastEvent?.code || '—'}
          </div>
          <div className="mt-0.5 text-[11px] font-mono text-slate-400">
            KeyboardEvent.code
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Modifier State
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-xs">
            {(
              [
                ['Ctrl', modifiers.ctrl],
                [platform === 'macos' ? 'Option' : 'Alt', modifiers.alt],
                ['Shift', modifiers.shift],
                [platform === 'macos' ? 'Cmd' : 'Win', modifiers.meta],
              ] as const
            ).map(([label, active]) => (
              <span
                key={label}
                className={`rounded-md px-2 py-0.5 border ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200 font-bold'
                    : 'border-slate-800 bg-slate-950/60 text-slate-500'
                }`}
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Detected Combination
          </div>
          <div className="mt-1 font-mono text-lg font-bold text-purple-300 truncate">
            {lastEvent?.displayLabel ?? 'Waiting...'}
          </div>
          <div className="mt-0.5 text-[11px] font-mono text-slate-400">
            {lastEvent?.repeat ? 'Repeat event' : 'Single stroke'}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">
            Supported
          </div>
          <div className="mt-2 flex items-center gap-2 font-mono text-sm">
            {lastEvent ? (
              lastEvent.supported ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                  <CheckCircle2 className="h-4 w-4" /> Supported
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                  <XCircle className="h-4 w-4" /> Unmapped Key
                </span>
              )
            ) : (
              <span className="text-slate-400">Press any key</span>
            )}
          </div>
        </div>
      </div>

      {/* 3D Keyboard Sync */}
      <Keyboard3DCanvas
        platform={platform}
        pressedCodes={pressedCodes}
        floatingCommandText={lastEvent?.displayLabel ?? 'PRESS ANY KEY'}
        showMonitor={false}
        heightClass="h-[310px]"
      />

      {/* Event Stream Log */}
      <div className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Keyboard className="h-4 w-4 text-cyan-400" />
          <span>Recent Key Events</span>
        </div>
        {history.length === 0 ? (
          <p className="text-xs text-slate-400 font-mono">
            No key events recorded yet. Try Ctrl + Space, Option + B, or Ctrl + R.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3">Combination</th>
                  <th className="py-2 pr-3">Raw Key</th>
                  <th className="py-2 pr-3">Code</th>
                  <th className="py-2 pr-3">Supported</th>
                </tr>
              </thead>
              <tbody>
                {history.map((ev, i) => (
                  <tr key={`${ev.timestamp}-${i}`} className="border-b border-slate-900/70">
                    <td className="py-1.5 pr-3 text-cyan-300 font-semibold">
                      {ev.displayLabel}
                    </td>
                    <td className="py-1.5 pr-3 text-slate-300">
                      {ev.rawKey === ' ' ? 'Space' : ev.rawKey}
                    </td>
                    <td className="py-1.5 pr-3 text-purple-300">{ev.code}</td>
                    <td className="py-1.5 pr-3">
                      {ev.supported ? (
                        <span className="text-emerald-400">Yes</span>
                      ) : (
                        <span className="text-amber-400">No</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
