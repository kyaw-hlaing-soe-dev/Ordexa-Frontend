import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  changeDemoOrder,
  type OrderChange,
  confirmTelegramOrder,
  createManualOrder,
  updateOrderStatus,
  verifyOrderPayment,
} from '../api/orders.api'
import { ordersKeys } from '../api/orders.keys'
import type { CreateManualOrderPayload, OrderStatus } from '../types/order.types'

export function useOrderMutations(businessId: string) {
  const queryClient = useQueryClient()

  const invalidateOrders = () =>
    queryClient.invalidateQueries({ queryKey: ordersKeys.all(businessId) })

  const createMutation = useMutation({
    mutationFn: (payload: CreateManualOrderPayload) => createManualOrder(businessId, payload),
    onSuccess: invalidateOrders,
  })

  const statusMutation = useMutation({
    mutationFn: ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
      updateOrderStatus(businessId, orderId, status),
    onSuccess: invalidateOrders,
  })

  const confirmTelegramMutation = useMutation({
    mutationFn: (orderId: string) => confirmTelegramOrder(businessId, orderId),
    onSuccess: invalidateOrders,
  })

  const verifyPaymentMutation = useMutation({
    mutationFn: (orderId: string) => verifyOrderPayment(businessId, orderId),
    onSuccess: invalidateOrders,
  })

  const changeOrder = useMutation({
    mutationFn: ({ orderId, change }: { orderId: string; change: OrderChange }) =>
      changeDemoOrder(businessId, orderId, change),
    onSuccess: invalidateOrders,
  })
  return {
    changeOrder,
    createOrder: createMutation,
    updateStatus: statusMutation,
    confirmTelegramOrder: confirmTelegramMutation,
    verifyPayment: verifyPaymentMutation,
  }
}
