import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'

interface DashboardCardProps {
  title: string
  icon: LucideIcon
  children: ReactNode
}

export function DashboardCard({ title, icon: Icon, children }: DashboardCardProps) {
  return (
    <WorkspaceCard className="only:col-span-full" contentClassName="p-4 sm:p-5">
      <h2 className="type-subsection mb-3.5 flex items-center gap-2.5 font-semibold text-text-primary">
        <span
          aria-hidden="true"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-ds-sm bg-brand-soft text-[var(--color-suite)]"
        >
          <Icon size={16} />
        </span>
        <span>{title}</span>
      </h2>
      {children}
    </WorkspaceCard>
  )
}
