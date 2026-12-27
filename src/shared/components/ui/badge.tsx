import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-ds-sm border px-2 py-0.5 text-caption font-medium transition-colors',
  {
    variants: {
      variant: {
        neutral:
          'border-border-card bg-surface-shell text-text-secondary',
        brand:
          'border-brand/25 bg-brand text-on-brand',
        suite:
          'border-[var(--color-suite)]/25 bg-[var(--color-brand-soft)] text-[var(--color-suite-hover)]',
        success:
          'border-success/25 bg-[var(--color-success-soft)] text-success',
        warning:
          'border-warning/25 bg-[var(--color-warning-soft)] text-warning',
        danger:
          'border-danger/25 bg-[var(--color-danger-soft)] text-danger',
        info:
          'border-info/25 bg-[var(--color-info-soft)] text-info',
        purple:
          'border-border-card bg-surface-shell text-text-secondary',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
