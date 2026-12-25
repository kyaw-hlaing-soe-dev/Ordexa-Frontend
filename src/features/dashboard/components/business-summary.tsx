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
            contentClassName="h-full"
            className="min-w-0 first:col-span-2 @xl:first:col-span-1"
          >
            <dl className="flex h-full flex-col justify-between gap-2">
              <dt className="type-secondary flex items-center justify-between gap-2 font-medium">
                {t(key)}
                <Icon size={20} className="shrink-0 text-muted-text" aria-hidden />
              </dt>
              <dd className="type-page tabular-nums wrap-anywhere @xl:text-lg @2xl:text-section @4xl:text-page">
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
