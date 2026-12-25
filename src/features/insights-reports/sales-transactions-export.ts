import { getYangonDateKey } from './sales-overview-date'
import { escapeCsvCell } from './sales-overview-export'
import type { SalesOverviewTransaction } from './sales-overview.types'

export { downloadSalesOverviewCsv as downloadSalesTransactionsCsv } from './sales-overview-export'

export interface SalesTransactionsCsvLabels {
  orderId: string
  orderDate: string
  customer: string
  productName: string
  quantity: string
  lineTotal: string
  orderTotal: string
}

export function buildSalesTransactionsCsv(
  transactions: readonly SalesOverviewTransaction[],
  labels: SalesTransactionsCsvLabels,
): string {
  const rows = [
    [
      labels.orderId,
      labels.orderDate,
      labels.customer,
      labels.productName,
      labels.quantity,
      labels.lineTotal,
      labels.orderTotal,
    ],
    ...transactions.flatMap((transaction) =>
      transaction.items.map((item) => [
        transaction.orderId,
        getYangonDateKey(transaction.createdAt),
        transaction.customer,
        item.productName,
        String(item.quantity),
        String(item.lineTotal),
        String(transaction.totalAmount),
      ]),
    ),
  ]

  return `\uFEFF${rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')}`
}

export function salesTransactionsExportFilename(startDate: string | null, endDate: string | null) {
  const period = startDate && endDate ? `${startDate}-to-${endDate}` : 'custom-date-range'
  return `sales-transactions-${period}.csv`
}
