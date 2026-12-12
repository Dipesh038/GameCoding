import { useState } from 'react'
import { Accessibility, Monitor, Trash2, Volume2 } from 'lucide-react'
import { useSettingsStore } from '../stores/settingsStore'
import { useGameStore } from '../stores/gameStore'

export function SettingsPage() {
  const settings = useSettingsStore()
  const resetProgress = useGameStore((s) => s.resetProgress)
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <div className="space-y-6 pb-10 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
          Settings &amp; Preferences
        </h1>
        <p className="text-sm text-slate-400">
          Configure keyboard platform, Web Audio sound channels, 3D rendering, and
          accessibility.
        </p>
      </div>

      {/* Platform & Rendering */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-base font-display font-bold text-white">
          <Monitor className="h-4 w-4 text-cyan-400" />
          <span>Keyboard Platform &amp; 3D Engine</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Keyboard Layout Labels
            </label>
            <div className="flex gap-2">
              {(['macos', 'windows'] as const).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => settings.setPlatform(plat)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    settings.platform === plat
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  {plat === 'macos' ? 'macOS (Option / Cmd)' : 'Windows / Linux (Alt / Win)'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">
            <div>
              <div className="text-xs font-semibold text-white">
                3D WebGL Command Rig
              </div>
              <div className="text-[11px] text-slate-400">
                Disable to use lightweight 2D vector keyboard fallback.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.show3D}
              onChange={(e) => settings.setShow3D(e.target.checked)}
              className="h-4 w-4 accent-cyan-400"
            />
          </div>
        </div>
      </section>

      {/* Audio Settings */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-base font-display font-bold text-white">
            <Volume2 className="h-4 w-4 text-purple-400" />
            <span>Audio &amp; Mechanical Feedback</span>
          </div>
          <button
            type="button"
            onClick={settings.toggleMute}
            className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
              settings.muted
                ? 'border-rose-400/50 bg-rose-500/20 text-rose-200'
                : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
            }`}
          >
            {settings.muted ? 'Muted' : 'Sound Active'}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ['masterVolume', 'Master Volume'],
              ['keyboardVolume', 'Mechanical Keypress Volume'],
              ['sfxVolume', 'Success / Error SFX Volume'],
              ['musicVolume', 'Ambient Synth Volume'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-300">
                <span>{label}</span>
                <span className="font-mono text-cyan-300">
                  {Math.round(settings[key] * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings[key]}
                onChange={(e) => settings.setVolume(key, parseFloat(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Accessibility */}
      <section className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-base font-display font-bold text-white">
          <Accessibility className="h-4 w-4 text-emerald-400" />
          <span>Accessibility &amp; Assists</span>
        </div>

        {[
          {
            label: 'Reduced Motion',
            desc: 'Minimize floating animations and instant-snap 3D key travel.',
            checked: settings.reducedMotion,
            onChange: settings.setReducedMotion,
          },
          {
            label: 'High Contrast Mode',
            desc: 'Boost panel borders and foreground contrast for readability.',
            checked: settings.highContrast,
            onChange: settings.setHighContrast,
          },
          {
            label: 'Show Shortcut Hints',
            desc: 'Highlight expected physical keys on the 3D keyboard during missions.',
            checked: settings.showKeyHints,
            onChange: settings.setShowKeyHints,
          },
        ].map((item) => (
          <label
            key={item.label}
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 cursor-pointer"
          >
            <div>
              <div className="text-xs font-semibold text-white">{item.label}</div>
              <div className="text-[11px] text-slate-400">{item.desc}</div>
            </div>
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(e) => item.onChange(e.target.checked)}
              className="h-4 w-4 accent-cyan-400"
            />
          </label>
        ))}
      </section>

      {/* Reset Data */}
      <section className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border-rose-500/25">
        <div>
          <div className="text-sm font-bold text-rose-300">Reset Local Progress</div>
          <div className="text-xs text-slate-400">
            Clears XP, completed missions, achievements, and statistics stored in
            LocalStorage.
          </div>
        </div>
        {confirmReset ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                resetProgress()
                setConfirmReset(false)
              }}
              className="rounded-xl bg-rose-500 px-3.5 py-2 text-xs font-bold text-white"
            >
              Confirm Wipe
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border border-slate-700 px-3.5 py-2 text-xs text-slate-300"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900/50"
          >
            <Trash2 className="h-3.5 w-3.5" /> Reset Progress
          </button>
        )}
      </section>
    </div>
  )
}
