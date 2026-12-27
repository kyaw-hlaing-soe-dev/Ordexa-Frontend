import { useTranslation } from 'react-i18next'
import { Banknote, Clock, PackageCheck, ShoppingBag } from 'lucide-react'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { StatCard } from '@/shared/components/common/stat-card'
import type { OrderOverviewMetrics } from '../types/order.types'

const icons = {
  totalOrders: <ShoppingBag className="size-4" />,
  pendingOrders: <Clock className="size-4" />,
  inProgressOrders: <PackageCheck className="size-4" />,
  revenue: <Banknote className="size-4" />,
}

export function OrderOverviewCards({ overview }: { overview?: OrderOverviewMetrics }) {
  const { t } = useTranslation('orders')
  return (
    <section
      aria-label={t('overview.ariaLabel')}
      className="grid grid-cols-2 gap-3 @4xl:grid-cols-4 @4xl:gap-4"
    >
      {(['totalOrders', 'pendingOrders', 'inProgressOrders', 'revenue'] as const).map((key) => (
        <StatCard
          key={key}
          label={t('overview.' + key)}
          icon={icons[key]}
          value={
            !overview ? (
              '—'
            ) : key === 'revenue' ? (
              <MoneyDisplay amount={overview.revenue} />
            ) : (
              overview[key]
            )
          }
        />
      ))}
    </section>
  )
}
