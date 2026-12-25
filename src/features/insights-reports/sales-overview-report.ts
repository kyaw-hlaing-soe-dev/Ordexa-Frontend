import { filterSalesTransactions, getYangonDateKey } from './sales-overview-date'
import type {
  SalesDateRange,
  SalesOverviewResult,
  SalesOverviewTransaction,
} from './sales-overview.types'

/** Build the report from a transaction source; mock or API data can use the same calculation. */
export function buildSalesOverviewReport(
  sourceTransactions: readonly SalesOverviewTransaction[],
  dateRange: SalesDateRange,
  now: Date = new Date(),
): SalesOverviewResult {
  const transactions = filterSalesTransactions(sourceTransactions, dateRange, now)
  const completedTransactions = transactions.filter((order) => order.status === 'Completed')
  const totalSales = completedTransactions.reduce((total, order) => total + order.totalAmount, 0)
  const productsSold = completedTransactions.reduce(
    (total, order) => total + order.items.reduce((quantity, item) => quantity + item.quantity, 0),
    0,
  )

  const topProducts = completedTransactions
    .flatMap((order) => order.items)
    .reduce<SalesOverviewResult['topProducts']>((products, item) => {
      const product = products.find((candidate) => candidate.name === item.productName)
      if (product) {
        product.quantity += item.quantity
        product.sales += item.lineTotal
      } else {
        products.push({ name: item.productName, quantity: item.quantity, sales: item.lineTotal })
      }
      return products
    }, [])
    .sort((left, right) => right.quantity - left.quantity || right.sales - left.sales)
    .slice(0, 5)

  const dailySales = completedTransactions.reduce<Map<string, number>>((salesByDate, order) => {
    const date = getYangonDateKey(order.createdAt)
    salesByDate.set(date, (salesByDate.get(date) ?? 0) + order.totalAmount)
    return salesByDate
  }, new Map())

  return {
    metrics: {
      totalSales,
      totalOrders: completedTransactions.length,
      averageOrderValue: completedTransactions.length
        ? Math.round(totalSales / completedTransactions.length)
        : 0,
      productsSold,
      completedOrders: transactions.filter((order) => order.status === 'Completed').length,
      pendingOrders: transactions.filter((order) => order.status === 'Pending').length,
      cancelledOrders: transactions.filter((order) => order.status === 'Cancelled').length,
    },
    completedTransactions,
    topProducts,
    chartData: [...dailySales.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, sales]) => ({ date, sales })),
  }
}
