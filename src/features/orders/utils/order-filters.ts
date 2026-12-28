import { getYangonDateKey, addDays, formatYangonDate } from '@/shared/lib/date'
import type {
  DateFilterPreset,
  Order,
  OrderFilters,
  OrderOverviewMetrics,
} from '../types/order.types'

export { getYangonDateKey } from '@/shared/lib/date'
export function isOrderInDateFilter(
  orderCreatedAt: string,
  preset: DateFilterPreset,
  startDate: string,
  endDate: string,
  now: Date = new Date(),
): boolean {
  if (preset === 'all') return true

  const orderKey = getYangonDateKey(orderCreatedAt)
  const todayKey = getYangonDateKey(now)

  if (preset === 'today') {
    return orderKey === todayKey
  }

  if (preset === 'week') {
    const weekStartKey = addDays(todayKey, -6)
    return orderKey >= weekStartKey && orderKey <= todayKey
  }

  if (preset === 'month') {
    return orderKey.slice(0, 7) === todayKey.slice(0, 7)
  }

  if (preset === 'year') {
    return orderKey.slice(0, 4) === todayKey.slice(0, 4)
  }

  if (preset === 'custom') {
    if (startDate && orderKey < startDate) return false
    if (endDate && orderKey > endDate) return false
    return true
  }

  return true
}

export function filterOrdersByDate(
  orders: Order[],
  preset: DateFilterPreset,
  startDate: string,
  endDate: string,
): Order[] {
  return orders.filter((order) => isOrderInDateFilter(order.createdAt, preset, startDate, endDate))
}

export function filterOrders(orders: Order[], filters: OrderFilters): Order[] {
  const dateMatched = filterOrdersByDate(
    orders,
    filters.datePreset,
    filters.startDate,
    filters.endDate,
  )

  const query = filters.search.trim().toLowerCase()

  return dateMatched.filter((order) => {
    if (filters.source !== 'all' && order.source !== filters.source) {
      return false
    }
    if (filters.orderStatus !== 'all' && order.orderStatus !== filters.orderStatus) {
      return false
    }
    if (filters.paymentStatus !== 'all' && order.paymentStatus !== filters.paymentStatus) {
      return false
    }

    if (query) {
      const dateKey = getYangonDateKey(order.createdAt)
      const formattedDate = formatYangonDate(order.createdAt, 'en').toLowerCase()
      const matches =
        order.orderNumber.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.phone.toLowerCase().includes(query) ||
        dateKey.includes(query) ||
        formattedDate.includes(query)

      if (!matches) return false
    }

    return true
  })
}

export function computeOrderOverview(dateScopedOrders: Order[]): OrderOverviewMetrics {
  let pendingOrders = 0
  let inProgressOrders = 0
  let revenue = 0

  for (const order of dateScopedOrders) {
    if (order.orderStatus === 'Pending') {
      pendingOrders += 1
    } else if (order.orderStatus === 'Confirmed' || order.orderStatus === 'Processing') {
      inProgressOrders += 1
    }

    if (order.orderStatus !== 'Cancelled') {
      revenue += order.totalAmount
    }
  }

  return {
    totalOrders: dateScopedOrders.length,
    pendingOrders,
    inProgressOrders,
    revenue,
  }
}
