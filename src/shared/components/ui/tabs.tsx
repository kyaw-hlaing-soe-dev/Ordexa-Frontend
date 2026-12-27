import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

interface TabItem<T extends string> {
  value: T
  label: ReactNode
  count?: number
}

interface TabsProps<T extends string> {
  value: T
  onValueChange: (value: T) => void
  items: readonly TabItem<T>[]
  ariaLabel: string
  className?: string
}

export function Tabs<T extends string>({
  value,
  onValueChange,
  items,
  ariaLabel,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex max-w-full flex-wrap items-center gap-1 rounded-ds-md border border-border-card bg-surface-shell p-1',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(item.value)}
            className={cn(
              'inline-flex min-h-9 items-center gap-1.5 rounded-ds-sm px-3 py-1.5 text-sm font-medium transition-colors duration-150',
              active
                ? 'bg-surface text-text-primary shadow-panel'
                : 'text-muted-text hover:text-text-primary',
            )}
          >
            <span>{item.label}</span>
            {item.count !== undefined ? (
              <span
                className={cn(
                  'rounded-ds-sm px-1.5 py-0.5 text-xs tabular-nums',
                  active
                    ? 'bg-brand-soft text-text-primary font-semibold'
                    : 'bg-surface text-muted-text',
                )}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
