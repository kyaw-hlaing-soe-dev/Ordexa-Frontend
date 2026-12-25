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
        'flex min-h-44 flex-col items-center justify-center gap-2 rounded-ds-lg border border-danger/35 bg-danger/10 p-6 text-center',
        className,
      )}
    >
      <AlertTriangle className="h-6 w-6 text-[var(--color-danger)]" aria-hidden="true" />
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
