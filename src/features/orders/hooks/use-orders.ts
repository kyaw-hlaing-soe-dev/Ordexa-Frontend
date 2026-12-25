import { useQuery } from '@tanstack/react-query'
import { listOrderProducts, listVisibleOrders } from '../api/orders.api'
import { ordersKeys } from '../api/orders.keys'
import type { OrderFilters } from '../types/order.types'

export function useOrders(businessId: string, filters: OrderFilters, enabled = true) {
  return useQuery({
    queryKey: ordersKeys.list(businessId, filters),
    queryFn: () => listOrders(businessId, filters),
    enabled: enabled && Boolean(businessId),
  })
}

export function useOrderProducts(id: string) {
  return useQuery({
    queryKey: ordersKeys.products(id),
    queryFn: () => listOrderProducts(id),
  })
}
