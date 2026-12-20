import { X } from 'lucide-react'

// Simple popup box used to confirm delete or cancel actions
function ConfirmDialog(props) {
  if (!props.open) {
    return null
  }

  let title = props.title || 'Confirm action'
  let confirmLabel = props.confirmLabel || 'Confirm'
  let cancelLabel = props.cancelLabel || 'Cancel'

  let buttonClass = 'rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 '
  if (props.destructive) {
    buttonClass = buttonClass + 'bg-rose-600 hover:bg-rose-700'
  } else {
    buttonClass = buttonClass + 'bg-blue-700 hover:bg-blue-800'
  }

  function stopClick(e) {
    e.stopPropagation()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      onClick={props.onCancel}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={stopClick}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={props.onCancel}
            aria-label="Close"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {props.description && (
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            {props.description}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={props.onCancel}
            disabled={props.busy}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={props.onConfirm}
            disabled={props.busy}
            className={buttonClass}
          >
            {props.busy ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
