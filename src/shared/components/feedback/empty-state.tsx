import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex min-h-44 flex-col items-center justify-center gap-2.5 rounded-ds-lg border border-dashed border-[var(--color-border-card)] bg-[var(--color-surface)] p-6 text-center',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-11 items-center justify-center rounded-ds-lg border border-border-card bg-surface-shell text-text-primary"
      >
        <Inbox className="size-5" />
      </span>
      <h3 className="type-card">{title}</h3>
      {description ? <p className="max-w-md type-secondary">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  )
}
