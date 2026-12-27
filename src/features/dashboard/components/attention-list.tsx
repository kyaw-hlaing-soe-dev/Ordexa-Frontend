import { ClipboardCheck, ListChecks, Truck, Wallet } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Task } from '../dashboard.types'
import { DashboardCard } from './dashboard-card'

const icons = { confirm: ClipboardCheck, ship: Truck, payment: Wallet }

export function AttentionList({ tasks }: { tasks?: Task[] }) {
  const { t } = useTranslation('dashboard')
  const pending = tasks?.filter((task) => task.count > 0)
  return (
    <DashboardCard title={t('attention')} icon={ListChecks}>
      {!pending?.length ? (
        <p className="type-secondary">{t(pending ? 'clear' : 'pendingHint')}</p>
      ) : (
        <ul className="divide-y divide-border-card">
          {pending.map(({ key, count }) => {
            const Icon = icons[key]
            return (
              <li key={key} className="flex min-h-12 items-center gap-3 py-2.5">
                <span
                  aria-hidden="true"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-ds-md border border-[var(--color-suite)]/20 bg-[var(--color-suite-soft)] text-[var(--color-suite)]"
                >
                  <Icon size={15} />
                </span>
                <span className="text-sm font-medium text-text-body">{t(key)}</span>
                <strong className="ml-auto rounded-ds-sm border border-warning/25 bg-[var(--color-warning-soft)] px-2 py-0.5 text-sm font-semibold tabular-nums text-warning">
                  {count}
                </strong>
              </li>
            )
          })}
        </ul>
      )}
    </DashboardCard>
  )
}
