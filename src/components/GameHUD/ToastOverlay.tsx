import { useEffect } from 'react'
import { Award, Sparkles, TrendingUp, X } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore'

export function ToastOverlay() {
  const toasts = useGameStore((s) => s.toasts)
  const dismissToast = useGameStore((s) => s.dismissToast)

  useEffect(() => {
    if (toasts.length === 0) return
    const timer = window.setTimeout(() => {
      dismissToast(toasts[0].id)
    }, 4500)
    return () => window.clearTimeout(timer)
  }, [toasts, dismissToast])

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="glass-panel-bright flex items-start gap-3 rounded-xl px-4 py-3 shadow-2xl animate-in fade-in slide-in-from-bottom-2"
        >
          <div className="mt-0.5 rounded-lg bg-cyan-500/20 p-2 text-cyan-300">
            {toast.type === 'level-up' ? (
              <TrendingUp className="h-4 w-4 text-purple-300" />
            ) : toast.type === 'achievement' ? (
              <Award className="h-4 w-4 text-amber-300" />
            ) : (
              <Sparkles className="h-4 w-4 text-emerald-300" />
            )}
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold text-white">{toast.title}</div>
            <div className="text-xs text-slate-300">{toast.subtitle}</div>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-slate-400 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
