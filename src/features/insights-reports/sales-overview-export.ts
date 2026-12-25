import { formatMmk } from '@/shared/lib/currency'
import { formatWorkspaceDate } from '@/shared/lib/date'
import type {
  SalesOverviewChartPoint,
  SalesOverviewMetrics,
  SalesOverviewProduct,
} from './sales-overview.types'

export interface SalesOverviewCsvLabels {
  summary: string
  reportTitle: string
  dateRange: string
  metric: string
  value: string
  totalSales: string
  totalOrders: string
  averageOrderValue: string
  productsSold: string
  salesTrend: string
  date: string
  sales: string
  topProducts: string
  productName: string
  quantity: string
  totalProductSales: string
  orderSummary: string
  status: string
  count: string
  completed: string
  pending: string
  cancelled: string
}

interface BuildSalesOverviewCsvInput {
  title: string
  rangeLabel: string
  metrics: SalesOverviewMetrics
  chartData: SalesOverviewChartPoint[]
  products: SalesOverviewProduct[]
  labels: SalesOverviewCsvLabels
  lang: 'en' | 'my'
}

export function escapeCsvCell(value: string): string {
  const safeValue = /^[=+\-@]/.test(value) ? `'${value}` : value
  return /[",\n\r]/.test(safeValue) ? `"${safeValue.replace(/"/g, '""')}"` : safeValue
}

export function buildSalesOverviewCsv({
  title,
  rangeLabel,
  metrics,
  chartData,
  products,
  labels,
  lang,
}: BuildSalesOverviewCsvInput): string {
  const rows = [
    [labels.summary],
    [labels.reportTitle, title],
    [labels.dateRange, rangeLabel],
    [],
    [labels.metric, labels.value],
    [labels.totalSales, formatMmk(metrics.totalSales)],
    [labels.totalOrders, String(metrics.totalOrders)],
    [labels.averageOrderValue, formatMmk(metrics.averageOrderValue)],
    [labels.productsSold, String(metrics.productsSold)],
    [],
    [labels.salesTrend],
    [labels.date, labels.sales],
    ...chartData.map((point) => [formatWorkspaceDate(point.date, lang), formatMmk(point.sales)]),
    [],
    [labels.topProducts],
    [labels.productName, labels.quantity, labels.totalProductSales],
    ...products.map((product) => [
      product.name,
      String(product.quantity),
      formatMmk(product.sales),
    ]),
    [],
    [labels.orderSummary],
    [labels.status, labels.count],
    [labels.completed, String(metrics.completedOrders)],
    [labels.pending, String(metrics.pendingOrders)],
    [labels.cancelled, String(metrics.cancelledOrders)],
  ]

  return `\uFEFF${rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')}`
}

export function salesOverviewExportFilename(
  startDate: string | null,
  endDate: string | null,
  extension: 'csv' | 'pdf',
): string {
  const period = startDate && endDate ? `${startDate}-to-${endDate}` : 'custom-date-range'
  return `sales-overview-${period}.${extension}`
}

export function downloadSalesOverviewCsv(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename

  try {
    document.body.appendChild(anchor)
    anchor.click()
  } finally {
    anchor.remove()
    URL.revokeObjectURL(url)
  }
}
