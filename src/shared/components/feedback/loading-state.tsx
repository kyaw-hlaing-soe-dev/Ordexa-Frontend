import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils'

interface LoadingStateProps {
  label?: string
  className?: string
}

export function LoadingState({ label, className }: LoadingStateProps) {
  const { t } = useTranslation('common')
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex min-h-40 flex-col items-center justify-center gap-2.5 rounded-ds-lg border border-[var(--color-border-card)] bg-[var(--color-surface)] p-6 type-secondary',
        className,
      )}
    >
      <Loader2
        className="h-5 w-5 motion-safe:animate-spin text-[var(--color-suite)]"
        aria-hidden="true"
      />
      <span>{label ?? t('loading')}</span>
    </div>
  )
}
