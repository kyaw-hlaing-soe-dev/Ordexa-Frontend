export type SalesOverviewOrderStatus = 'Completed' | 'Pending' | 'Cancelled'

export interface SalesOverviewTransactionItem {
  productName: string
  quantity: number
  lineTotal: number
}

export interface SalesOverviewTransaction {
  orderId: string
  createdAt: string
  customer: string
  items: readonly SalesOverviewTransactionItem[]
  totalAmount: number
  status: SalesOverviewOrderStatus
}

export type SalesDatePreset =
  'today' | 'rolling7' | 'rolling30' | 'week' | 'month' | 'quarter' | 'year' | 'custom'

export interface SalesDateRange {
  preset: SalesDatePreset
  startDate: string
  endDate: string
}

export interface SalesDateBounds {
  startDate: string
  endDate: string
}

export interface SalesOverviewChartPoint {
  date: string
  sales: number
}

export interface SalesOverviewMetrics {
  totalSales: number
  totalOrders: number
  averageOrderValue: number
  productsSold: number
  completedOrders: number
  pendingOrders: number
  cancelledOrders: number
}

export interface SalesOverviewProduct {
  name: string
  quantity: number
  sales: number
}

export interface SalesOverviewResult {
  metrics: SalesOverviewMetrics
  completedTransactions: SalesOverviewTransaction[]
  topProducts: SalesOverviewProduct[]
  chartData: SalesOverviewChartPoint[]
}
