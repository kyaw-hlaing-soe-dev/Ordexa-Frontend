import { Banknote, ShoppingBag, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import type { Summary } from '../dashboard.types'

const icons = { sales: Banknote, orders: ShoppingBag, customers: Users }

export function BusinessSummary({ summary }: { summary?: Summary }) {
  const { t } = useTranslation('dashboard')
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="grid grid-cols-2 gap-3 @xl:grid-cols-3 @xl:gap-panel"
    >
      {(['sales', 'orders', 'customers'] as const).map((key) => {
        const Icon = icons[key]
        return (
          <WorkspaceCard
            key={key}
            contentClassName="h-full p-4 sm:p-5"
            className="min-w-0 first:col-span-2 @xl:first:col-span-1"
          >
            <dl className="flex h-full flex-col justify-between gap-3">
              <dt className="type-secondary flex items-center justify-between gap-2 font-medium">
                <span>{t(key)}</span>
                  <span
                  aria-hidden="true"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-ds-md border border-[var(--color-suite)]/20 bg-[var(--color-suite-soft)] text-[var(--color-suite)]"
                >
                  <Icon size={17} />
                </span>
              </dt>
              <dd className="text-2xl font-bold tracking-tight tabular-nums text-text-primary wrap-anywhere @xl:text-xl @2xl:text-[1.45rem] @4xl:text-[1.6rem]">
                {!summary || summary[key] === null ? (
                  <>
                    <span aria-hidden>—</span>
                    <span className="sr-only">{t('unavailable')}</span>
                  </>
                ) : key === 'sales' ? (
                  <MoneyDisplay amount={summary.sales!} />
                ) : (
                  summary[key].toLocaleString('en-US')
                )}
              </dd>
            </dl>
          </WorkspaceCard>
        )
      })}
    </div>
  )
}
