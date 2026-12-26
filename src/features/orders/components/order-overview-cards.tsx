import { useTranslation } from 'react-i18next'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import type { OrderOverviewMetrics } from '../types/order.types'

export function OrderOverviewCards({ overview }: { overview?: OrderOverviewMetrics }) {
  const { t } = useTranslation('orders')
  return (
    <dl aria-label={t('overview.ariaLabel')} className="order-metrics">
      {(['totalOrders', 'pendingOrders', 'inProgressOrders', 'revenue'] as const).map((key) => (
        <div key={key}>
          <dt>{t('overview.' + key)}</dt>
          <dd>
            {!overview ? (
              '—'
            ) : key === 'revenue' ? (
              <MoneyDisplay amount={overview.revenue} />
            ) : (
              overview[key]
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
