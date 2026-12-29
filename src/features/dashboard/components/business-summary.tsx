import { Banknote, ShoppingBag, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { StatCard } from '@/shared/components/common/stat-card'
import type { Summary } from '../dashboard.types'

const icons = { sales: Banknote, orders: ShoppingBag, customers: Users }

export function BusinessSummary({ summary }: { summary?: Summary }) {
  const { t } = useTranslation('dashboard')
  return (
    <div aria-live="polite" aria-atomic="true" className="metric-strip grid-cols-2 @xl:grid-cols-3">
      {(['sales', 'orders', 'customers'] as const).map((key) => {
        const Icon = icons[key]
        return (
          <StatCard
            key={key}
            className="first:col-span-2 @xl:first:col-span-1"
            label={t(key)}
            icon={<Icon size={17} />}
            value={
              !summary || summary[key] === null ? (
                <>
                  <span aria-hidden>—</span>
                  <span className="sr-only">{t('unavailable')}</span>
                </>
              ) : key === 'sales' ? (
                <MoneyDisplay amount={summary.sales!} />
              ) : (
                summary[key].toLocaleString('en-US')
              )
            }
          />
        )
      })}
    </div>
  )
}
