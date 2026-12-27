import type { ReactNode } from 'react'
import { WorkspaceCard } from './workspace-card'

interface StatCardProps {
  label: string
  value: ReactNode
}

export function StatCard({ label, value }: StatCardProps) {
  return (
    <WorkspaceCard className="min-w-0" contentClassName="h-full p-3 sm:p-5">
      <dl className="flex h-full flex-col justify-between gap-2 wrap-anywhere">
        <dt className="type-secondary">{label}</dt>
        <dd className="type-section tabular-nums text-brand">{value ?? '—'}</dd>
      </dl>
    </WorkspaceCard>
  )
}
