import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/utils'
export function Table({ className, ...props }: ComponentProps<'table'>) {
  return (
    <table
      {...props}
      className={cn('workspace-table w-full border-collapse text-left', className)}
    />
  )
}
