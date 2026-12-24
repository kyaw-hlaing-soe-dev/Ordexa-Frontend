import type {
  CreateManualOrderPayload,
  Order,
  OrderFilters,
  OrderProductOption,
  OrdersListResult,
  OrderStatus,
} from '../types/order.types'
import { computeOrderOverview, filterOrders, filterOrdersByDate } from '../utils/order-filters'
import { createInitialMockOrders, MOCK_ORDER_PRODUCTS } from './mock-orders.data'

// In-memory store per businessId; replace bodies with apiClient calls once backend /orders endpoints exist.
const ordersStoreByBusiness = new Map<string, Order[]>()

function getStoreForBusiness(businessId: string): Order[] {
  let store = ordersStoreByBusiness.get(businessId)
  if (!store) {
    store = createInitialMockOrders(businessId)
    ordersStoreByBusiness.set(businessId, store)
  }
  return store
}

function cloneOrder(order: Order): Order {
  return {
    ...order,
    items: order.items.map((item) => ({ ...item })),
    history: order.history.map((entry) => ({ ...entry })),
    paymentScreenshot: order.paymentScreenshot ? { ...order.paymentScreenshot } : undefined,
  }
}

export async function listOrders(
  businessId: string,
  filters: OrderFilters,
): Promise<OrdersListResult> {
  const allOrders = getStoreForBusiness(businessId).map(cloneOrder)
  const dateScoped = filterOrdersByDate(
    allOrders,
    filters.datePreset,
    filters.startDate,
    filters.endDate,
  )
  const overview = computeOrderOverview(dateScoped)
  const orders = filterOrders(allOrders, filters)

  return {
    orders,
    allOrders,
    overview,
  }
}

export async function getOrderById(businessId: string, orderId: string): Promise<Order | null> {
  const found = getStoreForBusiness(businessId).find((o) => o.id === orderId)
  return found ? cloneOrder(found) : null
}

export async function listOrderProducts(): Promise<OrderProductOption[]> {
  return MOCK_ORDER_PRODUCTS.map((product) => ({ ...product }))
}

type PricingInput = Pick<Order, 'discount' | 'deliveryFee'> & {
  items: (CreateManualOrderPayload['items'][number] & { id?: string })[]
}
function priceOrder(payload: PricingInput) {
  const items = payload.items.map((item, idx) => ({
    id: item.id ?? `item-${Date.now()}-${idx}`,
    productId: item.productId,
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.quantity * item.unitPrice,
  }))
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const totalAmount = Math.max(0, subtotal - payload.discount + payload.deliveryFee)

  return { items, subtotal, totalAmount }
}

export async function createManualOrder(
  businessId: string,
  payload: CreateManualOrderPayload,
): Promise<Order> {
  const store = getStoreForBusiness(businessId)
  const now = new Date().toISOString()
  const sequence = 1001 + store.length
  const { items, subtotal, totalAmount } = priceOrder(payload)

  const newOrder: Order = {
    id: `ord-${Date.now()}`,
    orderNumber: `ORD-2026-${sequence}`,
    businessId,
    createdAt: now,
    customerName: payload.customerName,
    phone: payload.phone,
    deliveryAddress: payload.deliveryAddress,
    source: 'Manual',
    items,
    subtotal,
    discount: payload.discount,
    deliveryFee: payload.deliveryFee,
    totalAmount,
    orderStatus: 'Pending',
    paymentMethod: payload.paymentMethod,
    paymentStatus: payload.paymentStatus,
    notes: payload.notes || undefined,
    history: [
      {
        id: `hist-${Date.now()}`,
        status: 'Pending',
        note: 'Manual order created.',
        actor: 'Store Admin',
        timestamp: now,
      },
    ],
  }

  ordersStoreByBusiness.set(businessId, [newOrder, ...store])
  return cloneOrder(newOrder)
}

export async function updateOrderStatus(
  businessId: string,
  orderId: string,
  nextStatus: OrderStatus,
  note?: string,
): Promise<Order> {
  const store = getStoreForBusiness(businessId)
  const target = store.find((o) => o.id === orderId)
  if (!target) {
    throw new Error(`Order ${orderId} not found`)
  }

  const now = new Date().toISOString()
  const updated: Order = {
    ...target,
    orderStatus: nextStatus,
    history: [
      ...target.history,
      {
        id: `hist-${Date.now()}`,
        status: nextStatus,
        note: note ?? `Status updated to ${nextStatus}.`,
        actor: 'Store Admin',
        timestamp: now,
      },
    ],
  }

  ordersStoreByBusiness.set(
    businessId,
    store.map((o) => (o.id === orderId ? updated : o)),
  )
  return cloneOrder(updated)
}

export async function confirmTelegramOrder(businessId: string, orderId: string): Promise<Order> {
  return updateOrderStatus(businessId, orderId, 'Confirmed', 'Telegram order confirmed by admin.')
}

export async function verifyOrderPayment(businessId: string, orderId: string): Promise<Order> {
  const store = getStoreForBusiness(businessId)
  const target = store.find((o) => o.id === orderId)
  if (!target || !target.paymentScreenshot) {
    throw new Error(`Payment screenshot not found for order ${orderId}`)
  }

  const now = new Date().toISOString()
  const updated: Order = {
    ...target,
    paymentScreenshot: {
      ...target.paymentScreenshot,
      verificationStatus: 'Verified',
      verifiedBy: 'Store Admin',
      verifiedAt: now,
    },
    history: [
      ...target.history,
      {
        id: `hist-${Date.now()}`,
        status: target.orderStatus,
        note: `Payment screenshot (${target.paymentScreenshot.method}) verified.`,
        actor: 'Store Admin',
        timestamp: now,
      },
    ],
  }

  ordersStoreByBusiness.set(
    businessId,
    store.map((o) => (o.id === orderId ? updated : o)),
  )
  return cloneOrder(updated)
}

// Keep deleted rows reserved because demo order numbers depend on the store length.
const deletedOrderIds = new Map<string, Set<string>>()

export type OrderChange =
  | (Pick<Order, 'customerName' | 'phone' | 'deliveryAddress' | 'notes'> & PricingInput)
  | { paymentScreenshot: Order['paymentScreenshot'] }
  | 'delete'

export async function changeDemoOrder(businessId: string, orderId: string, change: OrderChange) {
  const target = getStoreForBusiness(businessId).find((order) => order.id === orderId)
  const deleted = deletedOrderIds.get(businessId) ?? new Set<string>()
  if (!target || deleted.has(orderId)) throw new Error('Order unavailable')
  if (change === 'delete') {
    deleted.add(orderId)
    deletedOrderIds.set(businessId, deleted)
  } else if ('items' in change) {
    Object.assign(target, change, priceOrder(change))
  } else Object.assign(target, change)
}

export async function listVisibleOrders(businessId: string, filters: OrderFilters) {
  const result = await listOrders(businessId, filters)
  const deleted = deletedOrderIds.get(businessId)
  if (!deleted?.size) return result
  const visible = (order: Order) => !deleted.has(order.id)
  const allOrders = result.allOrders.filter(visible)
  return {
    allOrders,
    orders: result.orders.filter(visible),
    overview: computeOrderOverview(
      filterOrdersByDate(allOrders, filters.datePreset, filters.startDate, filters.endDate),
    ),
  }
}
