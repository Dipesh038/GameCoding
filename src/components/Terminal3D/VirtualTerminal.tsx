import { TerminalState } from '../../types'
import { getSelectionRange } from '../../features/terminal/textSelection'
import { Pause, Play, ShieldAlert, Terminal as TerminalIcon } from 'lucide-react'

interface VirtualTerminalProps {
  state: TerminalState
  focused: boolean
  onFocusToggle: () => void
  capturePaused: boolean
  onTogglePauseCapture: () => void
  pendingSequencePrefix?: string | null
  feedback?: { type: 'success' | 'error' | 'info'; message: string } | null
}

export function VirtualTerminal({
  state,
  focused,
  onFocusToggle,
  capturePaused,
  onTogglePauseCapture,
  pendingSequencePrefix,
  feedback,
}: VirtualTerminalProps) {
  const selection = getSelectionRange(state.cursor, state.mark)

  const renderInteractiveLine = () => {
    const text = state.input
    const cursor = Math.max(0, Math.min(state.cursor, text.length))
    const chars = text.split('')

    return (
      <span className="whitespace-pre-wrap break-all font-mono text-sm md:text-base leading-relaxed">
        {chars.map((ch, idx) => {
          const isSelected =
            selection !== null && idx >= selection.start && idx < selection.end
          const isCursor = idx === cursor
          return (
            <span
              key={idx}
              className={
                isCursor
                  ? 'bg-cyan-400 text-slate-950 font-bold rounded-[2px] shadow-[0_0_10px_rgba(34,211,238,0.9)]'
                  : isSelected
                    ? 'bg-purple-500/45 text-cyan-100 border-b-2 border-purple-300'
                    : 'text-slate-100'
              }
            >
              {ch}
            </span>
          )
        })}
        {cursor === chars.length && (
          <span
            className={`inline-block w-2.5 h-5 align-middle ml-0.5 rounded-[2px] ${
              focused && !capturePaused
                ? 'bg-cyan-400 animate-pulse shadow-[0_0_12px_rgba(34,211,238,0.95)]'
                : 'bg-slate-500/60 border border-slate-400'
            }`}
          />
        )}
      </span>
    )
  }

  return (
    <div
      onClick={() => {
        if (!focused) onFocusToggle()
      }}
      tabIndex={0}
      role="region"
      aria-label="Virtual macOS zsh terminal"
      className={`glass-panel-bright rounded-2xl overflow-hidden transition-all cursor-text ${
        focused && !capturePaused
          ? 'ring-2 ring-cyan-400/70 shadow-[0_0_35px_rgba(34,211,238,0.22)]'
          : 'ring-1 ring-slate-700/80 opacity-95'
      }`}
    >
      {/* macOS Terminal Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-slate-950/90 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-rose-500/90" />
            <span className="h-3 w-3 rounded-full bg-amber-400/90" />
            <span className="h-3 w-3 rounded-full bg-emerald-400/90" />
          </div>
          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-300">
            <TerminalIcon className="h-3.5 w-3.5 text-cyan-400" />
            <span>zsh — mac@terminal-quest — 80×24</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="rounded-md border border-purple-500/30 bg-purple-950/50 px-2 py-0.5 text-purple-200">
            keymap: {state.keymapMode}
          </span>

          {state.mark !== null && (
            <span className="rounded-md border border-cyan-400/40 bg-cyan-950/60 px-2 py-0.5 text-cyan-200">
              MARK: col {state.mark}
            </span>
          )}

          {state.process.status !== 'idle' && (
            <span
              className={`rounded-md border px-2 py-0.5 font-semibold ${
                state.process.status === 'paused-output'
                  ? 'border-amber-400/50 bg-amber-950/60 text-amber-200'
                  : state.process.status === 'suspended'
                    ? 'border-purple-400/50 bg-purple-950/60 text-purple-200'
                    : state.process.status === 'exited'
                      ? 'border-rose-400/50 bg-rose-950/60 text-rose-200'
                      : 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
              }`}
            >
              {state.process.status.toUpperCase()}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onTogglePauseCapture()
            }}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 transition ${
              capturePaused
                ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                : 'border-cyan-400/30 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20'
            }`}
          >
            {capturePaused ? (
              <>
                <Play className="h-3 w-3" /> Resume Capture
              </>
            ) : (
              <>
                <Pause className="h-3 w-3" /> Pause Capture
              </>
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onFocusToggle()
            }}
            className={`rounded-md border px-2 py-0.5 font-semibold transition ${
              focused
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-400/50 bg-amber-500/20 text-amber-200 animate-pulse'
            }`}
          >
            {focused ? '● FOCUSED' : 'CLICK TO FOCUS'}
          </button>
        </div>
      </div>

      {/* Terminal Screen Buffer */}
      <div className="min-h-[170px] max-h-[230px] overflow-y-auto bg-[#030712]/95 p-4 font-mono text-xs md:text-sm">
        {state.lines.slice(-8).map((line, i) => (
          <div key={i} className="text-slate-400 leading-relaxed whitespace-pre-wrap">
            {line}
          </div>
        ))}

        {state.process.status === 'running' && (
          <div className="my-1.5 flex items-center gap-2 rounded border border-emerald-500/30 bg-emerald-950/30 px-2.5 py-1 text-xs text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <span>
              Running: <strong>{state.process.processName}</strong> —{' '}
              {state.process.statusMessage}
            </span>
          </div>
        )}

        {state.process.status === 'paused-output' && (
          <div className="my-1.5 flex items-center gap-2 rounded border border-amber-500/40 bg-amber-950/40 px-2.5 py-1 text-xs text-amber-200">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
            <span>
              XOFF Pause Active (Ctrl + S). Terminal output frozen until you press{' '}
              <strong>Ctrl + Q</strong>.
            </span>
          </div>
        )}

        {/* Active Prompt Line */}
        <div className="mt-1 flex flex-wrap items-baseline">
          <span className="mr-2 font-mono text-sm font-semibold text-cyan-400 select-none">
            {state.historySearchActive
              ? `(bck-i-search)\`${state.historySearchQuery}': `
              : state.prompt}
          </span>
          {renderInteractiveLine()}
        </div>

        {pendingSequencePrefix && (
          <div className="mt-2 inline-flex items-center gap-2 rounded-md border border-purple-400/40 bg-purple-950/60 px-2.5 py-1 text-xs text-purple-200">
            <span>Sequence armed:</span>
            <kbd className="rounded bg-purple-900/80 px-1.5 py-0.5 font-semibold">
              {pendingSequencePrefix}
            </kbd>
            <span>waiting for next key...</span>
          </div>
        )}
      </div>

      {/* Bottom Status & Feedback Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/15 bg-slate-950/85 px-4 py-2 text-xs">
        <span className="font-mono text-slate-300 truncate max-w-full">
          {feedback ? (
            <span
              className={
                feedback.type === 'success'
                  ? 'text-emerald-300 font-semibold'
                  : feedback.type === 'error'
                    ? 'text-rose-300 font-semibold'
                    : 'text-cyan-300'
              }
            >
              {feedback.message}
            </span>
          ) : (
            state.lastEventMessage
          )}
        </span>
        <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400">
          <span>
            cursor: <strong className="text-cyan-300">{state.cursor}</strong>/
            {state.input.length}
          </span>
          {state.killRing && (
            <span className="hidden sm:inline truncate max-w-[180px]">
              kill-ring:{' '}
              <strong className="text-purple-300">"{state.killRing}"</strong>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
