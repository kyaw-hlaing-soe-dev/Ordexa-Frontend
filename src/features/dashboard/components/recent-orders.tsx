import { Table } from '@/shared/components/data-table/table'
import { ReceiptText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { StatusBadge } from '@/shared/components/common/status-badge'
import type { RecentOrder } from '../dashboard.types'
import { DashboardCard } from './dashboard-card'

const tones = {
  new: 'neutral',
  confirmed: 'info',
  packed: 'warning',
  delivered: 'success',
} as const

export function RecentOrders({ orders }: { orders?: RecentOrder[] }) {
  const { t } = useTranslation('dashboard')
  return (
    <DashboardCard title={t('recent')} icon={ReceiptText}>
      {!orders?.length ? (
        <p className="type-secondary">{t(orders ? 'empty' : 'ordersHint')}</p>
      ) : (
        <Table aria-label={t('recent')} className="block w-full @xl:table">
          <thead className="sr-only @xl:not-sr-only">
            <tr>
              <th scope="col" className="pl-2">
                {t('order')}
              </th>
              <th scope="col">{t('customer')}</th>
              <th scope="col" className="text-right">
                {t('amount')}
              </th>
              <th scope="col" className="pr-2 text-right">
                {t('status')}
              </th>
            </tr>
          </thead>
          <tbody className="block @xl:table-row-group">
            {orders.slice(0, 5).map((order) => (
              <tr
                key={order.id}
                className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 border-b py-3 last:border-b-0 @max-xl:*:border-0 @max-xl:*:p-0 @xl:table-row"
              >
                <td className="pl-2 font-semibold text-text-primary">#{order.id}</td>
                <td className="wrap-anywhere">{order.customer ?? '—'}</td>
                <td className="text-right font-medium tabular-nums @max-xl:col-start-1 @max-xl:row-start-2 @max-xl:text-left">
                  {order.amount === null ? '—' : <MoneyDisplay amount={order.amount} />}
                </td>
                <td className="col-start-2 row-start-2 pr-2 text-right">
                  <StatusBadge tone={tones[order.status]} label={t(order.status)} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </DashboardCard>
  )
}
