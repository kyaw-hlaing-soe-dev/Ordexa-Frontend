import { ApiError } from '@/shared/api/api-error'
import { apiClient } from '@/shared/api/client'
import type {
  CreateManualOrderPayload,
  Order,
  OrderFilters,
  OrderProductOption,
  OrdersListResult,
  OrderStatus,
} from '../types/order.types'
import { computeOrderOverview, filterOrders, filterOrdersByDate } from '../utils/order-filters'
import {
  createDemoManualOrder,
  getDemoOrderById,
  listDemoOrderProducts,
  listDemoOrders,
  updateDemoOrderStatus,
  verifyDemoOrderPayment,
} from './orders.demo'

const DEMO_BUSINESS_ID = 'demo'

function decodeOrder(row: Order): Order {
  return {
    ...row,
    discount: Number(row.discount),
    subtotal: Number(row.subtotal),
    totalAmount: Number(row.totalAmount),
    deliveryFee: Number(row.deliveryFee),
    items: row.items.map((i) => ({
      ...i,
      unitPrice: Number(i.unitPrice),
      lineTotal: Number(i.lineTotal),
    })),
  }
}

const base = (id: string) => '/businesses/' + id + '/orders'

const STATUS_ACTIONS: Record<Exclude<OrderStatus, 'Pending'>, string> = {
  Confirmed: 'confirm',
  Processing: 'pack',
  Delivered: 'deliver',
  Cancelled: 'cancel',
}

export async function listOrders(
  businessId: string,
  filters: OrderFilters,
): Promise<OrdersListResult> {
  const allOrders =
    businessId === DEMO_BUSINESS_ID
      ? listDemoOrders(businessId)
      : (await apiClient.get<{ data: Order[] }>(base(businessId))).data.map(decodeOrder)
  const dateScoped = filterOrdersByDate(
    allOrders,
    filters.datePreset,
    filters.startDate,
    filters.endDate,
  )
  return {
    orders: filterOrders(allOrders, filters),
    allOrders,
    overview: computeOrderOverview(dateScoped),
  }
}

export async function getOrderById(businessId: string, orderId: string): Promise<Order | null> {
  if (businessId === DEMO_BUSINESS_ID) {
    return getDemoOrderById(businessId, orderId)
  }
  try {
    return decodeOrder(
      (await apiClient.get<{ data: Order }>(base(businessId) + '/' + orderId)).data,
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

export async function listOrderProducts(businessId: string): Promise<OrderProductOption[]> {
  if (businessId === DEMO_BUSINESS_ID) {
    return listDemoOrderProducts()
  }
  const res = await apiClient.get<{ data: { id: string; name: string; price: string }[] }>(
    '/businesses/' + businessId + '/products',
  )
  return res.data.map((p) => ({ id: p.id, name: p.name, unitPrice: Number(p.price) }))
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
  const res = await apiClient.post<{ data: Order }>(base(businessId), payload, {
    idempotencyKey: crypto.randomUUID(),
  })
  return decodeOrder(res.data)
}

export async function updateOrderStatus(
  businessId: string,
  orderId: string,
  nextStatus: OrderStatus,
  note?: string,
): Promise<Order> {
  if (businessId === DEMO_BUSINESS_ID) {
    return updateDemoOrderStatus(businessId, orderId, nextStatus, note)
  }
  if (nextStatus === 'Pending') {
    throw new Error('Pending is not a valid order transition')
  }
  const action = STATUS_ACTIONS[nextStatus]
  const res = await apiClient.post<{ data: Order }>(
    base(businessId) + '/' + orderId + '/' + action,
    undefined,
    { idempotencyKey: crypto.randomUUID() },
  )
  return decodeOrder(res.data)
}

export async function confirmTelegramOrder(businessId: string, orderId: string): Promise<Order> {
  return updateOrderStatus(businessId, orderId, 'Confirmed', 'Telegram order confirmed by admin.')
}

export async function verifyOrderPayment(businessId: string, orderId: string): Promise<Order> {
  if (businessId !== DEMO_BUSINESS_ID) throw new Error('No payment evidence')
  return verifyDemoOrderPayment(businessId, orderId)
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
