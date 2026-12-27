import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: string
  menuButton?: ReactNode
  actions: ReactNode
  titleClassName?: string
  contentClassName?: string
}

export function PageHeader({
  title,
  description,
  menuButton,
  actions,
  titleClassName,
  contentClassName,
}: PageHeaderProps) {
  return (
    <div
      role="group"
      aria-label={title}
      className="@container border-b border-border-card bg-surface px-panel py-3 md:px-6"
    >
      <div
        className={`mx-auto flex max-w-6xl flex-col gap-2 @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:gap-5 ${contentClassName ?? ''}`}
      >
        <div
          className={`flex min-h-control gap-3 [&>button]:size-control ${description ? 'items-start' : 'items-center'}`}
        >
          {menuButton}
          <div className="min-w-0">
            <h1 className={`type-page text-section @3xl:text-page ${titleClassName ?? ''}`}>
              {title}
            </h1>
            {description ? <p className="mt-1 type-secondary">{description}</p> : null}
          </div>
        </div>
        {actions && (
          <div className="flex min-h-control items-center justify-between gap-2 @3xl:gap-5">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}
