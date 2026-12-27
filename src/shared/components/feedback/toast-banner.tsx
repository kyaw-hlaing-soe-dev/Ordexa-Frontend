import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

export type ToastKind = 'success' | 'info' | 'warning' | 'error'

const styles: Record<ToastKind, string> = {
  success:
    'border-success/25 bg-[var(--color-success-soft)] text-success',
  info: 'border-info/25 bg-[var(--color-info-soft)] text-info',
  warning: 'border-warning/25 bg-[var(--color-warning-soft)] text-warning',
  error: 'border-danger/25 bg-[var(--color-danger-soft)] text-danger',
}

const icons = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
  error: AlertTriangle,
}

export function ToastBanner({
  kind = 'info',
  message,
  onDismiss,
  dismissLabel = 'Dismiss',
  className,
}: {
  kind?: ToastKind
  message: string
  onDismiss?: () => void
  dismissLabel?: string
  className?: string
}) {
  const Icon = icons[kind]
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={cn(
        'flex items-center justify-between gap-3 rounded-ds-base border px-3.5 py-2.5 text-sm shadow-panel',
        styles[kind],
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span className="wrap-anywhere font-medium">{message}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-ds-sm hover:bg-black/5"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}
