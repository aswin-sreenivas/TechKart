import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'

// Shows small popup messages at the bottom right corner
function ToastContainer() {
  const store = useStore()
  const toasts = store.toasts

  if (toasts.length === 0) {
    return null
  }

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:right-6 sm:bottom-6 sm:px-0">
      {toasts.map(function (toast) {
        let boxClass = 'pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg '
        let icon = <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />

        if (toast.type === 'error') {
          boxClass = boxClass + 'border-rose-200 bg-rose-50 text-rose-900'
          icon = <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        } else if (toast.type === 'info') {
          boxClass = boxClass + 'border-slate-200 bg-white text-slate-800'
          icon = <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
        } else {
          boxClass = boxClass + 'border-emerald-200 bg-emerald-50 text-emerald-900'
        }

        function handleDismiss() {
          store.dismissToast(toast.id)
        }

        return (
          <div key={toast.id} className={boxClass}>
            {icon}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close"
              className="rounded p-0.5 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default ToastContainer
