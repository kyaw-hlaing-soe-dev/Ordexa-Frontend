import { LiveSales } from './live-sales'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Banknote, Download, PackageCheck, Receipt, ShoppingBag } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatWorkspaceDate } from '@/shared/lib/date'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { PageHeader } from '@/shared/components/common/page-header'
import { StatCard } from '@/shared/components/common/stat-card'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { SalesOverviewPrintReport } from '../components/sales-overview-print-report'
import { SalesDateRangeFilter } from '../components/sales-date-range-filter'
import {
  OrderSummary,
  SalesTransactionsTable,
  TopSellingProducts,
} from '../components/sales-overview-panels'
import { PeriodComparison } from '../components/period-comparison'
import { SalesTrendChart } from '../components/sales-trend-chart'
import { useSalesDateRange } from '../hooks/use-sales-date-range'
import { DEV_ONLY_SALES_OVERVIEW_DATA } from '../sales-overview.mock'
import { buildSalesOverviewReport } from '../sales-overview-report'
import {
  buildSalesOverviewCsv,
  downloadSalesOverviewCsv,
  salesOverviewExportFilename,
} from '../sales-overview-export'
import {
  filterSalesTransactions,
  previousPeriod,
  resolveSalesDateBounds,
} from '../sales-overview-date'
import {
  buildSalesTransactionsCsv,
  downloadSalesTransactionsCsv,
  salesTransactionsExportFilename,
} from '../sales-transactions-export'
import { isDemoWorkspace } from '@/shared/constants/app.constants'

function printReport(title: string) {
  const previousTitle = document.title
  try {
    document.title = title
    window.print()
  } finally {
    document.title = previousTitle
  }
}

interface SalesOverviewPageProps {
  businessId?: string
  menuButton: ReactNode
}

export function SalesOverviewPage({ menuButton, businessId }: SalesOverviewPageProps) {
  return isDemoWorkspace(businessId) ? (
    <DemoSales menuButton={menuButton} />
  ) : (
    <LiveSales shop={businessId ?? ''} menuButton={menuButton} />
  )
}
function DemoSales({ menuButton }: SalesOverviewPageProps) {
  const { t, i18n } = useTranslation('insightsReports')
  const lang = i18n.resolvedLanguage === 'my' ? 'my' : 'en'
  const countLocale = i18n.resolvedLanguage === 'my' ? 'my-MM' : 'en-US'
  const { dateRange, setPreset, setCustomDate } = useSalesDateRange()
  const {
    dateRange: transactionDateRange,
    setPreset: setTransactionPreset,
    setCustomDate: setTransactionCustomDate,
  } = useSalesDateRange('transactions')
  const overview = buildSalesOverviewReport(DEV_ONLY_SALES_OVERVIEW_DATA.transactions, dateRange)
  const transactionBounds = resolveSalesDateBounds(transactionDateRange)
  const transactions = filterSalesTransactions(
    DEV_ONLY_SALES_OVERVIEW_DATA.transactions,
    transactionDateRange,
  ).filter((transaction) => transaction.status === 'Completed')
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [exportFeedback, setExportFeedback] = useState<{
    kind: 'success' | 'error' | 'info'
    message: string
  } | null>(null)
  const exportMenuRef = useRef<HTMLDivElement>(null)
  const exportButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!exportMenuOpen) return
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!exportMenuRef.current?.contains(event.target as Node)) setExportMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsidePointer)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePointer)
  }, [exportMenuOpen])

  const bounds = resolveSalesDateBounds(dateRange)
  const dailySales = new Map(overview.chartData.map((point) => [point.date, point.sales]))
  const graph = []
  if (bounds) {
    const start = Date.parse(bounds.startDate)
    const end = Date.parse(bounds.endDate)
    if (end - start <= 366 * 86400000) {
      for (let day = start; day <= end; day += 86400000) {
        const date = new Date(day).toISOString().slice(0, 10)
        graph.push({ date, sales: dailySales.get(date) ?? 0 })
      }
    }
  }
  const rangeLabel = bounds
    ? bounds.startDate === bounds.endDate
      ? formatWorkspaceDate(bounds.startDate, lang)
      : `${formatWorkspaceDate(bounds.startDate, lang)} – ${formatWorkspaceDate(bounds.endDate, lang)}`
    : t('export.invalidRange')
  const filename = salesOverviewExportFilename(
    bounds?.startDate ?? null,
    bounds?.endDate ?? null,
    'csv',
  )
  const pdfFilename = salesOverviewExportFilename(
    bounds?.startDate ?? null,
    bounds?.endDate ?? null,
    'pdf',
  )
  const transactionsFilename = salesTransactionsExportFilename(
    transactionBounds?.startDate ?? null,
    transactionBounds?.endDate ?? null,
  )

  const exportCsv = () => {
    try {
      const csv = buildSalesOverviewCsv({
        title: t('title'),
        rangeLabel,
        metrics: overview.metrics,
        chartData: overview.chartData,
        products: overview.topProducts,
        labels: {
          summary: t('export.reportSummary'),
          reportTitle: t('export.reportTitle'),
          dateRange: t('export.dateRange'),
          metric: t('export.metric'),
          value: t('export.value'),
          totalSales: t('metrics.totalSales'),
          totalOrders: t('metrics.totalOrders'),
          averageOrderValue: t('metrics.averageOrderValue'),
          productsSold: t('metrics.productsSold'),
          salesTrend: t('chart.title'),
          date: t('transactions.date'),
          sales: t('chart.salesLabel'),
          topProducts: t('topProducts.title'),
          productName: t('transactions.productName'),
          quantity: t('transactions.quantity'),
          totalProductSales: t('topProducts.totalSales'),
          orderSummary: t('orderSummary.title'),
          status: t('orderSummary.status'),
          count: t('orderSummary.count'),
          completed: t('orderSummary.completed'),
          pending: t('orderSummary.pending'),
          cancelled: t('orderSummary.cancelled'),
        },
        lang,
      })
      downloadSalesOverviewCsv(csv, filename)
      setExportFeedback({ kind: 'success', message: t('export.csvSuccess') })
    } catch {
      setExportFeedback({ kind: 'error', message: t('export.error') })
    }
  }

  const exportTransactionsCsv = () => {
    try {
      const csv = buildSalesTransactionsCsv(transactions, {
        orderId: t('transactions.orderId'),
        orderDate: t('transactions.orderDate'),
        customer: t('transactions.customer'),
        productName: t('transactions.productName'),
        quantity: t('transactions.quantity'),
        lineTotal: t('transactions.lineTotal'),
        orderTotal: t('transactions.orderTotal'),
      })
      downloadSalesTransactionsCsv(csv, transactionsFilename)
      setExportFeedback({ kind: 'success', message: t('transactions.csvSuccess') })
    } catch {
      setExportFeedback({ kind: 'error', message: t('export.error') })
    }
  }

  const exportPdf = () => {
    try {
      printReport(pdfFilename.replace(/\.pdf$/, ''))
      setExportFeedback({ kind: 'info', message: t('export.pdfReady') })
    } catch {
      setExportFeedback({ kind: 'error', message: t('export.error') })
    }
  }

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description')}
        menuButton={menuButton}
        actions={<Badge variant="neutral">{t('developmentSample')}</Badge>}
      />

      <div className="p-panel md:p-6">
        <div className="@container mx-auto max-w-6xl space-y-5">
          {exportFeedback ? (
            <ToastBanner
              kind={exportFeedback.kind}
              message={exportFeedback.message}
              onDismiss={() => setExportFeedback(null)}
            />
          ) : null}
          <SalesDateRangeFilter
            dateRange={dateRange}
            actions={
              <div className="relative" ref={exportMenuRef}>
                <Button
                  type="button"
                  variant="outline"
                  ref={exportButtonRef}
                  aria-controls="sales-overview-export-options"
                  aria-expanded={exportMenuOpen}
                  onClick={() => setExportMenuOpen((open) => !open)}
                >
                  <Download className="size-4" aria-hidden="true" />
                  {t('export.label')}
                </Button>
                {exportMenuOpen ? (
                  <div
                    role="group"
                    id="sales-overview-export-options"
                    aria-label={t('export.options')}
                    className="absolute right-0 z-20 mt-1 grid min-w-44 gap-1 rounded-ds-md border border-border-card bg-surface p-1 shadow-raised"
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        setExportMenuOpen(false)
                        exportButtonRef.current?.focus()
                      }
                    }}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      className="justify-start"
                      onClick={() => {
                        setExportMenuOpen(false)
                        exportCsv()
                      }}
                    >
                      {t('export.summaryCsv')}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="justify-start"
                      onClick={() => {
                        setExportMenuOpen(false)
                        exportPdf()
                      }}
                    >
                      {t('export.pdf')}
                    </Button>
                  </div>
                ) : null}
              </div>
            }
            onPresetChange={(preset) => {
              setExportFeedback(null)
              setPreset(preset)
            }}
            onCustomDateChange={(field, value) => {
              setExportFeedback(null)
              setCustomDate(field, value)
            }}
          />

          <section
            aria-label={t('metrics.ariaLabel')}
            className="grid grid-cols-2 gap-3 @4xl:grid-cols-4 @4xl:gap-panel"
          >
            <StatCard
              label={t('metrics.totalSales')}
              icon={<Banknote className="size-4" />}
              value={<MoneyDisplay amount={overview.metrics.totalSales} />}
            />
            <StatCard
              label={t('metrics.totalOrders')}
              icon={<ShoppingBag className="size-4" />}
              value={overview.metrics.totalOrders.toLocaleString(countLocale)}
            />
            <StatCard
              label={t('metrics.averageOrderValue')}
              icon={<Receipt className="size-4" />}
              value={<MoneyDisplay amount={overview.metrics.averageOrderValue} />}
            />
            <StatCard
              label={t('metrics.productsSold')}
              icon={<PackageCheck className="size-4" />}
              value={overview.metrics.productsSold.toLocaleString(countLocale)}
            />
          </section>

          <section aria-label={t('chart.title')}>
            {!overview.chartData.length && graph.length > 0 && (
              <h3 className="type-secondary mb-2">{t('chart.emptyTitle')}</h3>
            )}
            <SalesTrendChart chartData={graph.length ? graph : overview.chartData}>
              {bounds && graph.length > 0 && (
                <PeriodComparison
                  bounds={bounds}
                  current={String(overview.metrics.totalSales)}
                  demoSales={String(
                    buildSalesOverviewReport(DEV_ONLY_SALES_OVERVIEW_DATA.transactions, {
                      preset: 'custom',
                      ...previousPeriod(bounds),
                    }).metrics.totalSales,
                  )}
                />
              )}
            </SalesTrendChart>
          </section>

          <section
            aria-label={t('summarySection')}
            className="grid gap-panel @xl:grid-cols-2 @4xl:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]"
          >
            <TopSellingProducts products={overview.topProducts} />
            <OrderSummary metrics={overview.metrics} />
          </section>

          <SalesTransactionsTable
            transactions={transactions}
            dateRange={transactionDateRange}
            onPresetChange={(preset) => {
              setExportFeedback(null)
              setTransactionPreset(preset)
            }}
            onCustomDateChange={(field, value) => {
              setExportFeedback(null)
              setTransactionCustomDate(field, value)
            }}
            exportAction={
              <Button type="button" variant="outline" onClick={exportTransactionsCsv}>
                <Download className="size-4" aria-hidden="true" />
                {t('transactions.exportCsv')}
              </Button>
            }
          />
        </div>
      </div>
      <SalesOverviewPrintReport
        rangeLabel={rangeLabel}
        metrics={overview.metrics}
        chartData={overview.chartData}
        products={overview.topProducts}
      />
    </>
  )
}
