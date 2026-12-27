import { AlertTriangle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'

interface ErrorStateProps {
  title?: string
  description?: string
  retryLabel?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
  className,
}: ErrorStateProps) {
  const { t } = useTranslation('common')
  return (
    <div
      role="alert"
      className={cn(
        'flex min-h-44 flex-col items-center justify-center gap-2.5 rounded-ds-lg border border-danger/30 bg-rose-50/70 p-6 text-center',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-10 items-center justify-center rounded-ds-md bg-rose-100 text-[var(--color-danger)]"
      >
        <AlertTriangle className="h-5 w-5" />
      </span>
      <h3 className="type-card">{title ?? t('errorTitle')}</h3>
      <p className="max-w-md type-secondary">{description ?? t('errorDescription')}</p>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="mt-2">
          {retryLabel ?? t('errorRetry')}
        </Button>
      ) : null}
    </div>
  )
}
