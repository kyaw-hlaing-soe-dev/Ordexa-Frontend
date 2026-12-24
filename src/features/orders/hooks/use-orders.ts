import { useQuery } from '@tanstack/react-query'
import { listOrderProducts, listVisibleOrders } from '../api/orders.api'
import { ordersKeys } from '../api/orders.keys'
import type { OrderFilters } from '../types/order.types'

export function useOrders(businessId: string, filters: OrderFilters) {
  return useQuery({
    queryKey: ordersKeys.list(businessId, filters),
    queryFn: () => listVisibleOrders(businessId, filters),
    enabled: Boolean(businessId),
  })
}

export function useOrderProducts() {
  return useQuery({
    queryKey: ordersKeys.products(),
    queryFn: listOrderProducts,
  })
}
