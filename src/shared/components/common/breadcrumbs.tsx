import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'

export interface BreadcrumbItem {
  label: string
  to?: string
  onClick?: () => void
}

export function Breadcrumbs({
  items,
  ariaLabel = 'Breadcrumb',
}: {
  items: readonly BreadcrumbItem[]
  ariaLabel?: string
}) {
  if (!items.length) return null
  return (
    <nav
      aria-label={ariaLabel}
      className="flex flex-wrap items-center gap-1 text-xs text-muted-text"
    >
      {items.map((item, index) => {
        const last = index === items.length - 1
        return (
          <span key={item.label} className="inline-flex items-center gap-1">
            {index > 0 ? <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" /> : null}
            {item.to && !last ? (
              <Link to={item.to} className="hover:text-text-primary hover:underline">
                {item.label}
              </Link>
            ) : item.onClick && !last ? (
              <button
                type="button"
                onClick={item.onClick}
                className="hover:text-text-primary hover:underline"
              >
                {item.label}
              </button>
            ) : (
              <span className={last ? 'font-medium text-text-primary' : undefined}>
                {item.label}
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}
