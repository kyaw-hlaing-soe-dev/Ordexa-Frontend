import { expect, it } from 'vitest'
import { DEV_ONLY_SALES_OVERVIEW_DATA } from '../sales-overview.mock'
import { buildSalesOverviewCsv, salesOverviewExportFilename } from '../sales-overview-export'
import { buildSalesOverviewReport } from '../sales-overview-report'
import type { SalesDateRange } from '../sales-overview.types'

const labels = {
  summary: 'Report Summary',
  reportTitle: 'Report title',
  dateRange: 'Date range',
  metric: 'Metric',
  value: 'Value',
  totalSales: 'Total Sales',
  totalOrders: 'Total Orders',
  averageOrderValue: 'Average Order Value',
  productsSold: 'Products Sold',
  salesTrend: 'Sales Trend',
  date: 'Date',
  sales: 'Sales',
  topProducts: 'Top-Selling Products',
  productName: 'Product Name',
  quantity: 'Quantity',
  totalProductSales: 'Total Sales (MMK)',
  orderSummary: 'Order Summary',
  status: 'Status',
  count: 'Orders',
  completed: 'Completed',
  pending: 'Pending',
  cancelled: 'Cancelled',
}

const range: SalesDateRange = {
  preset: 'custom',
  startDate: '2026-12-20',
  endDate: '2026-12-22',
}

it('builds a summary-only CSV for the selected range without transaction details', () => {
  const result = buildSalesOverviewReport(
    DEV_ONLY_SALES_OVERVIEW_DATA.transactions,
    range,
    new Date('2026-12-25T06:30:00.000Z'),
  )
  const csv = buildSalesOverviewCsv({
    title: 'Sales Overview',
    rangeLabel: 'Dec 20, 2026 – Dec 22, 2026',
    metrics: result.metrics,
    chartData: result.chartData,
    products: result.topProducts,
    labels,
    lang: 'en',
  })

  expect(csv).toContain('Report Summary')
  expect(csv).toContain('Dec 20, 2026 – Dec 22, 2026')
  expect(csv).toContain('120,500 MMK')
  expect(csv).toContain('Sales Trend')
  expect(csv).toContain('Top-Selling Products')
  expect(csv).toContain('Order Summary')
  expect(csv).not.toContain('Sales Transactions')
  expect(csv).not.toContain('ORD-2026-2044')
})

it('escapes commas, quotes, and newlines in CSV values', () => {
  const result = buildSalesOverviewReport(
    DEV_ONLY_SALES_OVERVIEW_DATA.transactions,
    range,
    new Date('2026-12-25T06:30:00.000Z'),
  )
  const csv = buildSalesOverviewCsv({
    title: 'Shop, "North"\nCounter',
    rangeLabel: 'Custom, "Range"',
    metrics: result.metrics,
    chartData: result.chartData,
    products: result.topProducts,
    labels,
    lang: 'en',
  })

  expect(csv).toContain('Report title,"Shop, ""North""\nCounter"')
  expect(csv).toContain('Date range,"Custom, ""Range"""')
})

it('still builds a zero-summary CSV for an empty date range', () => {
  const result = buildSalesOverviewReport(
    DEV_ONLY_SALES_OVERVIEW_DATA.transactions,
    { preset: 'custom', startDate: '2026-01-01', endDate: '2026-01-05' },
    new Date('2026-12-25T06:30:00.000Z'),
  )
  const csv = buildSalesOverviewCsv({
    title: 'Sales Overview',
    rangeLabel: 'Jan 1, 2026 – Jan 5, 2026',
    metrics: result.metrics,
    chartData: result.chartData,
    products: result.topProducts,
    labels,
    lang: 'en',
  })

  expect(csv).toContain('Total Sales,0 MMK')
  expect(csv).toContain('Total Orders,0')
  expect(csv).toContain('Average Order Value,0 MMK')
  expect(csv).not.toContain('Sales Transactions')
  expect(csv).not.toContain('ORD-2026-')
})

it('creates filenames that include both selected date boundaries', () => {
  expect(salesOverviewExportFilename(range.startDate, range.endDate, 'csv')).toBe(
    'sales-overview-2026-12-20-to-2026-12-22.csv',
  )
})
