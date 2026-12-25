import type { OrderFilters } from '../types/order.types'

export const ordersKeys = {
  all: (businessId: string) => ['businesses', businessId, 'orders'] as const,
  lists: (businessId: string) => ['businesses', businessId, 'orders', 'list'] as const,
  list: (businessId: string, filters: OrderFilters) =>
    ['businesses', businessId, 'orders', 'list', filters] as const,
  detail: (businessId: string, orderId: string) =>
    ['businesses', businessId, 'orders', 'detail', orderId] as const,
  products: (id: string) => ['businesses', id, 'products', 'options'] as const,
}
