import type { ReactNode } from 'react'
import { WorkspaceCard } from './workspace-card'
import { cn } from '@/shared/lib/utils'

interface StatCardProps {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: ReactNode
  className?: string
}

export function StatCard({ label, value, hint, icon, className }: StatCardProps) {
  return (
    <WorkspaceCard className={cn('min-w-0', className)} contentClassName="h-full p-4 sm:p-5">
      <dl className="flex h-full flex-col justify-between gap-2.5 wrap-anywhere">
        <dt className="type-secondary flex items-center justify-between gap-2 font-medium text-text-secondary">
          <span>{label}</span>
          {icon ? (
            <span
              aria-hidden="true"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-ds-md border border-[var(--color-suite)]/20 bg-[var(--color-suite-soft)] text-[var(--color-suite)]"
            >
              {icon}
            </span>
          ) : null}
        </dt>
        <div>
          <dd className="text-xl font-bold tracking-tight tabular-nums text-text-primary sm:text-[1.45rem] sm:leading-tight">
            {value ?? '—'}
          </dd>
          {hint ? <p className="mt-1 text-xs text-text-secondary">{hint}</p> : null}
        </div>
      </dl>
    </WorkspaceCard>
  )
}
