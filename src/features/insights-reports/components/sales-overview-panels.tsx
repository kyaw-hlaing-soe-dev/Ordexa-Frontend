import { DataTable } from '@/shared/components/data-table/data-table'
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
  const maxSales = Math.max(1, ...products.map((p) => p.sales))

  return (
    <WorkspaceCard contentClassName="h-full p-4 sm:p-5">
      <h2 className="type-card mb-4 font-semibold text-text-primary">{t('topProducts.title')}</h2>
      <div className="space-y-4">
        {products.map((product, index) => {
          const share = Math.max(4, Math.round((product.sales / maxSales) * 100))
          return (
            <div key={product.name} className="space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-ds-sm bg-brand-soft text-xs font-semibold tabular-nums text-[var(--color-suite-hover)]">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="wrap-anywhere text-sm font-medium text-text-primary">
                      {product.name}
                    </p>
                    <p className="text-xs text-text-secondary">
                      {t('topProducts.quantity', { count: product.quantity })}
                    </p>
                  </div>
                </div>
                <MoneyDisplay
                  amount={product.sales}
                  className="shrink-0 text-sm font-semibold text-text-primary"
                />
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-shell">
                <div
                  className="h-full rounded-full bg-[var(--color-suite)]"
                  style={{ width: `${share}%` }}
                />
              </div>
            </div>
          )
        })}
        {products.length === 0 ? <p className="type-secondary">{t('topProducts.empty')}</p> : null}
      </div>
    </WorkspaceCard>
  )
}

export function OrderSummary({ metrics }: { metrics: SalesOverviewMetrics }) {
  const { t, i18n } = useTranslation('insightsReports')
  const countLocale = i18n.resolvedLanguage === 'my' ? 'my-MM' : 'en-US'
  const total = Math.max(
    1,
    metrics.completedOrders + metrics.pendingOrders + metrics.cancelledOrders,
  )
  const statuses = [
    {
      key: 'completed',
      count: metrics.completedOrders,
      dotClassName: 'bg-[var(--color-suite)]',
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
    <WorkspaceCard contentClassName="h-full p-4 sm:p-5">
      <h2 className="type-card mb-4 font-semibold text-text-primary">{t('orderSummary.title')}</h2>
      <dl className="space-y-3.5">
        {statuses.map((status) => (
          <div
            key={status.key}
            className="space-y-1.5 border-b border-border-card pb-3 last:border-0 last:pb-0"
          >
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-sm text-text-body">
                <span className={`size-2 rounded-full ${status.dotClassName}`} aria-hidden="true" />
                {t(`orderSummary.${status.key}`)}
              </dt>
              <dd className="font-semibold tabular-nums text-text-primary">
                {status.count.toLocaleString(countLocale)}
              </dd>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-shell">
              <div
                className={`h-full rounded-full ${status.dotClassName}`}
                style={{ width: `${Math.round((status.count / total) * 100)}%` }}
              />
            </div>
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
          <h2 className="type-card font-semibold text-text-primary">{t('transactions.title')}</h2>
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
        <div className="mt-4">
          <DataTable
            label={t('transactions.title')}
            rows={transactions.map((o) => ({ ...o, id: o.orderId }))}
            columns={[
              {
                label: t('transactions.orderId'),
                cell: (o) => <span className="font-medium text-text-primary">{o.orderId}</span>,
              },
              {
                label: t('transactions.date'),
                cell: (o) => formatYangonDateTime(o.createdAt, lang),
              },
              { label: t('transactions.customer'), cell: (o) => o.customer },
              { label: t('transactions.items'), cell: (o) => summarizeItems(o.items) },
              {
                label: t('transactions.totalAmount'),
                numeric: true,
                cell: (o) => <MoneyDisplay amount={o.totalAmount} />,
              },
            ]}
          />
        </div>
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
