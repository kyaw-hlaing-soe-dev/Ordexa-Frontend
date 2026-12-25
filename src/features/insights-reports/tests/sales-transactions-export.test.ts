import { expect, it } from 'vitest'
import { DEV_ONLY_SALES_OVERVIEW_DATA } from '../sales-overview.mock'
import { filterSalesTransactions } from '../sales-overview-date'
import {
  buildSalesTransactionsCsv,
  salesTransactionsExportFilename,
} from '../sales-transactions-export'

const labels = {
  orderId: 'Order ID',
  orderDate: 'Order Date',
  customer: 'Customer',
  productName: 'Product Name',
  quantity: 'Quantity',
  lineTotal: 'Line Total (MMK)',
  orderTotal: 'Order Total (MMK)',
}

it('exports one row per item for completed orders in the selected period', () => {
  const transactions = filterSalesTransactions(
    DEV_ONLY_SALES_OVERVIEW_DATA.transactions,
    { preset: 'custom', startDate: '2026-12-20', endDate: '2026-12-22' },
    new Date('2026-12-25T06:30:00.000Z'),
  ).filter((transaction) => transaction.status === 'Completed')

  const csv = buildSalesTransactionsCsv(transactions, labels)

  expect(csv).toContain(
    'Order ID,Order Date,Customer,Product Name,Quantity,Line Total (MMK),Order Total (MMK)',
  )
  expect(csv).toContain('ORD-2026-2044,2026-12-20,May Thiri,Mandalay Silk Longyi,2,64000,64000')
  expect(csv).toContain(
    'ORD-2026-2045,2026-12-21,Aung Thu Ya,Shan Green Tea Pack (250g),3,25500,28500',
  )
  expect(csv).toContain('ORD-2026-2046,2026-12-22,Hnin Wai Lwin,Inle Lotus Scarf,1,24500,28000')
  expect(csv).not.toContain('ORD-2026-2043')
  expect(csv).not.toContain('SKU')
  expect(csv).not.toContain('Unit Price')
})

it('escapes transaction CSV cells and retains all items in a multi-item order', () => {
  const order = DEV_ONLY_SALES_OVERVIEW_DATA.transactions[0]!
  const csv = buildSalesTransactionsCsv(
    [
      {
        ...order,
        customer: '=Example, "Shop"',
        items: [
          { productName: 'Product, "One"', quantity: 1, lineTotal: 5000 },
          { productName: 'Product Two', quantity: 2, lineTotal: 8000 },
        ],
      },
    ],
    labels,
  )

  expect(csv).toContain('"\'=Example, ""Shop"""')
  expect(csv).toContain('"Product, ""One"""')
  expect(csv.match(/ORD-2026-2048/g)).toHaveLength(2)
})

it('creates a transactions filename with the selected date range', () => {
  expect(salesTransactionsExportFilename('2026-12-01', '2026-12-25')).toBe(
    'sales-transactions-2026-12-01-to-2026-12-25.csv',
  )
})
