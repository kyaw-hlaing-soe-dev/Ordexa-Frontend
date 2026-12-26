import { Table } from '@/shared/components/data-table/table'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { formatYangonDateTime } from '@/shared/lib/date'
import { SalesTransactionDateRangeControls } from './sales-date-range-filter'
import type {
  SalesDatePreset,
  SalesDateRange,
  SalesOverviewMetrics,
  SalesOverviewProduct,
  SalesOverviewTransaction,
} from '../sales-overview.types'

export function TopSellingProducts({ products }: { products: SalesOverviewProduct[] }) {
  const { t } = useTranslation('insightsReports')

  return (
    <WorkspaceCard contentClassName="h-full">
      <h2 className="type-card mb-4 font-semibold">{t('topProducts.title')}</h2>
      <div className="space-y-4">
        {products.map((product, index) => (
          <div key={product.name} className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-ds-md bg-surface-shell text-xs font-semibold text-muted-text">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="wrap-anywhere text-sm font-medium">{product.name}</p>
                <p className="type-secondary mt-0.5">
                  {t('topProducts.quantity', { count: product.quantity })}
                </p>
              </div>
            </div>
            <MoneyDisplay amount={product.sales} className="shrink-0 text-sm font-semibold" />
          </div>
        ))}
        {products.length === 0 ? <p className="type-secondary">{t('topProducts.empty')}</p> : null}
      </div>
    </WorkspaceCard>
  )
}

export function OrderSummary({ metrics }: { metrics: SalesOverviewMetrics }) {
  const { t, i18n } = useTranslation('insightsReports')
  const countLocale = i18n.resolvedLanguage === 'my' ? 'my-MM' : 'en-US'
  const statuses = [
    {
      key: 'completed',
      count: metrics.completedOrders,
      dotClassName: 'bg-success',
    },
    {
      key: 'pending',
      count: metrics.pendingOrders,
      dotClassName: 'bg-warning',
    },
    {
      key: 'cancelled',
      count: metrics.cancelledOrders,
      dotClassName: 'bg-danger',
    },
  ] as const

  return (
    <WorkspaceCard contentClassName="h-full">
      <h2 className="type-card mb-4 font-semibold">{t('orderSummary.title')}</h2>
      <dl className="space-y-3">
        {statuses.map((status) => (
          <div
            key={status.key}
            className="flex items-center justify-between gap-3 border-b border-border-card pb-3 last:border-0 last:pb-0"
          >
            <dt className="flex items-center gap-2 text-sm">
              <span className={`size-2 rounded-full ${status.dotClassName}`} aria-hidden="true" />
              {t(`orderSummary.${status.key}`)}
            </dt>
            <dd className="font-semibold tabular-nums">
              {status.count.toLocaleString(countLocale)}
            </dd>
          </div>
        ))}
      </dl>
    </WorkspaceCard>
  )
}

function summarizeItems(items: SalesOverviewTransaction['items']) {
  return items.map((item) => `${item.productName} ×${item.quantity}`).join(', ')
}

export function SalesTransactionsTable({
  transactions,
  dateRange,
  onPresetChange,
  onCustomDateChange,
  exportAction,
}: {
  transactions: SalesOverviewTransaction[]
  dateRange: SalesDateRange
  onPresetChange: (preset: SalesDatePreset) => void
  onCustomDateChange: (field: 'startDate' | 'endDate', value: string) => void
  exportAction: ReactNode
}) {
  const { t, i18n } = useTranslation('insightsReports')
  const lang = i18n.resolvedLanguage === 'my' ? 'my' : 'en'

  return (
    <WorkspaceCard className="overflow-hidden" contentClassName="p-0 sm:p-0">
      <div className="flex flex-wrap items-end justify-between gap-2 px-panel pt-panel sm:px-5 sm:pt-5">
        <div>
          <h2 className="type-card font-semibold">{t('transactions.title')}</h2>
          <p className="type-secondary mt-1">{t('transactions.description')}</p>
        </div>
        <p className="type-secondary">{t('transactions.count', { count: transactions.length })}</p>
      </div>

      <div className="px-panel pt-4 sm:px-5">
        <SalesTransactionDateRangeControls
          dateRange={dateRange}
          onPresetChange={onPresetChange}
          onCustomDateChange={onCustomDateChange}
          actions={exportAction}
        />
      </div>

      {transactions.length ? (
        <>
          <div className="mt-4 hidden overflow-x-auto @5xl:block">
            <Table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-border-card bg-surface-shell text-xs font-semibold text-label">
                  <th scope="col" className="px-3 py-2.5">
                    {t('transactions.orderId')}
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    {t('transactions.date')}
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    {t('transactions.customer')}
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    {t('transactions.items')}
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right">
                    {t('transactions.totalAmount')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-card">
                {transactions.map((order) => (
                  <tr key={order.orderId} className="hover:bg-row-hover">
                    <td className="whitespace-nowrap px-3 py-3 font-medium">{order.orderId}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-muted-text">
                      {formatYangonDateTime(order.createdAt, lang)}
                    </td>
                    <td className="px-3 py-3">{order.customer}</td>
                    <td className="min-w-64 max-w-md px-3 py-3 text-muted-text">
                      {summarizeItems(order.items)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right font-semibold">
                      <MoneyDisplay amount={order.totalAmount} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          <div className="grid gap-3 px-panel pb-panel @xl:grid-cols-2 @5xl:hidden">
            {transactions.map((order) => (
              <article key={order.orderId} className="rounded-ds-md border border-border-card p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">{order.orderId}</h3>
                    <p className="type-secondary mt-1">
                      {formatYangonDateTime(order.createdAt, lang)}
                    </p>
                  </div>
                  <MoneyDisplay amount={order.totalAmount} className="text-sm font-semibold" />
                </div>
                <p className="mt-3 text-sm font-medium">{order.customer}</p>
                <p className="type-secondary mt-1 wrap-anywhere">{summarizeItems(order.items)}</p>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="p-panel pt-4 sm:px-5">
          <EmptyState
            title={t('transactions.emptyTitle')}
            description={t('transactions.emptyDescription')}
          />
        </div>
      )}
    </WorkspaceCard>
  )
}
