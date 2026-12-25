import { ClipboardList, Clock, Package, Wallet, type LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { StatCard } from '@/shared/components/common/stat-card'
import type { OrderOverviewMetrics } from '../types/order.types'

interface OrderOverviewCardsProps {
  overview?: OrderOverviewMetrics
}

function Metric({ icon: Icon, ...props }: ComponentProps<typeof StatCard> & { icon: LucideIcon }) {
  return (
    <div className="relative grid min-w-0 [&_dt]:pr-5">
      <StatCard {...props} />
      <Icon aria-hidden="true" className="absolute right-3 top-3 size-4 text-muted-text" />
    </div>
  )
}

export function OrderOverviewCards({ overview }: OrderOverviewCardsProps) {
  const { t } = useTranslation('orders')

  return (
    <section
      aria-label={t('overview.ariaLabel')}
      className="grid grid-cols-2 gap-3 @4xl:grid-cols-4 @4xl:gap-panel"
    >
      <Metric
        icon={ClipboardList}
        label={t('overview.totalOrders')}
        value={overview?.totalOrders}
      />
      <Metric icon={Clock} label={t('overview.pendingOrders')} value={overview?.pendingOrders} />
      <Metric
        icon={Package}
        label={t('overview.inProgressOrders')}
        value={overview?.inProgressOrders}
      />
      <Metric
        icon={Wallet}
        label={t('overview.revenue')}
        value={overview && <MoneyDisplay amount={overview.revenue} />}
      />
    </section>
  )
}
