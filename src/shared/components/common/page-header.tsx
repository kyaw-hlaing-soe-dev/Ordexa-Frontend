import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

interface PageHeaderProps {
  title: string
  description?: string
  breadcrumbs?: ReactNode
  contextBadge?: ReactNode
  menuButton?: ReactNode
  actions: ReactNode
  titleClassName?: string
  contentClassName?: string
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  contextBadge,
  menuButton,
  actions,
  titleClassName,
  contentClassName,
}: PageHeaderProps) {
  return (
    <div
      role="group"
      aria-label={title}
      className="@container border-b border-border-card bg-surface px-panel py-3.5 md:px-6 md:py-4"
    >
      <div
        className={cn(
          'mx-auto flex max-w-6xl flex-col gap-3 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:gap-5',
          contentClassName,
        )}
      >
        <div
          className={cn(
            'flex min-h-control gap-3 [&>button]:size-control',
            description || breadcrumbs ? 'items-start' : 'items-center',
          )}
        >
          {menuButton}
          <div className="min-w-0">
            {breadcrumbs ? <div className="mb-1">{breadcrumbs}</div> : null}
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className={cn('type-page text-section @3xl:text-page', titleClassName)}>
                {title}
              </h1>
              {contextBadge}
            </div>
            {description ? <p className="mt-1 type-secondary">{description}</p> : null}
          </div>
        </div>
        {actions ? (
          <div className="flex min-h-control items-center justify-between flex-wrap gap-2 @3xl:justify-end @3xl:gap-3">
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  )
}
