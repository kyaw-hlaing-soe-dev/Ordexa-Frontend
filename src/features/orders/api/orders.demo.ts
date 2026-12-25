import type {
  CreateManualOrderPayload,
  Order,
  OrderProductOption,
  OrderStatus,
} from '../types/order.types'
import { createInitialMockOrders, MOCK_ORDER_PRODUCTS } from './mock-orders.data'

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

export function listDemoOrders(businessId: string): Order[] {
  return getStoreForBusiness(businessId).map(cloneOrder)
}

export function getDemoOrderById(businessId: string, orderId: string): Order | null {
  const found = getStoreForBusiness(businessId).find((o) => o.id === orderId)
  return found ? cloneOrder(found) : null
}

export function listDemoOrderProducts(): OrderProductOption[] {
  return MOCK_ORDER_PRODUCTS.map((product) => ({ ...product }))
}

export function createDemoManualOrder(
  businessId: string,
  payload: CreateManualOrderPayload,
): Order {
  const store = getStoreForBusiness(businessId)
  const now = new Date().toISOString()
  const sequence = 1001 + store.length
  const items = payload.items.map((item, idx) => ({
    id: `item-${Date.now()}-${idx}`,
    productId: item.productId,
    productName: item.productName,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.quantity * item.unitPrice,
  }))
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const totalAmount = Math.max(0, subtotal - payload.discount + payload.deliveryFee)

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

export function updateDemoOrderStatus(
  businessId: string,
  orderId: string,
  nextStatus: OrderStatus,
  note?: string,
): Order {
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

export function verifyDemoOrderPayment(businessId: string, orderId: string): Order {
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
