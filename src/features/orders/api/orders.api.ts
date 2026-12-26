import { command } from '@/shared/api/command'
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
  changeDemoOrder as applyDemoChange,
  type OrderChange,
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

export async function createManualOrder(
  businessId: string,
  payload: CreateManualOrderPayload,
): Promise<Order> {
  if (businessId === DEMO_BUSINESS_ID) {
    return createDemoManualOrder(businessId, payload)
  }
  const result = await command(
    businessId,
    ['order', payload],
    async (idempotencyKey) =>
      decodeOrder(
        (await apiClient.post<{ data: Order }>(base(businessId), payload, { idempotencyKey })).data,
      ),
    async (id) =>
      decodeOrder((await apiClient.get<{ data: Order }>(base(businessId) + '/' + id)).data),
  )
  if (!result) throw Error('Order not found')
  return result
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
  const result = await command(
    businessId,
    ['transition', orderId, action],
    async (idempotencyKey) =>
      decodeOrder(
        (
          await apiClient.post<{ data: Order }>(
            base(businessId) + '/' + orderId + '/' + action,
            undefined,
            { idempotencyKey },
          )
        ).data,
      ),
  )
  if (!result) throw Error('Reload order')
  return result
}

export async function confirmTelegramOrder(businessId: string, orderId: string): Promise<Order> {
  return updateOrderStatus(businessId, orderId, 'Confirmed', 'Telegram order confirmed by admin.')
}

export async function verifyOrderPayment(businessId: string, orderId: string): Promise<Order> {
  if (businessId !== DEMO_BUSINESS_ID) throw new Error('No payment evidence')
  return verifyDemoOrderPayment(businessId, orderId)
}

export type { OrderChange }

export async function changeDemoOrder(businessId: string, orderId: string, change: OrderChange) {
  if (businessId !== DEMO_BUSINESS_ID) throw new Error('Order changes are demo-only')
  return applyDemoChange(businessId, orderId, change)
}
