import './orders.css'
import { ManualOrders } from './manual-orders'
import { OrderActionDialog } from '../components/order-action-dialog'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle2, Plus } from 'lucide-react'
import { PageHeader } from '@/shared/components/common/page-header'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { Button } from '@/shared/components/ui/button'
import { CreateManualOrderDialog } from '../components/create-manual-order-dialog'
import { OrderDetailsDrawer } from '../components/order-details-drawer'
import { OrderFiltersBar } from '../components/order-filters-bar'
import { OrderOverviewCards } from '../components/order-overview-cards'
import { OrderTable } from '../components/order-table'
import { PaymentScreenshotModal } from '../components/payment-screenshot-modal'
import { useOrderFilters } from '../hooks/use-order-filters'
import { useOrderMutations } from '../hooks/use-order-mutations'
import { useOrderProducts, useOrders } from '../hooks/use-orders'
import type { CreateManualOrderPayload, Order, OrderStatus } from '../types/order.types'
import { isDemoWorkspace } from '@/shared/constants/app.constants'
import { downloadOrdersExport } from '../utils/order-export'

interface OrdersPageProps {
  businessId: string
  menuButton?: ReactNode
  checkoutOnly?: boolean
}

export function OrdersPage(props: OrdersPageProps) {
  if (!isDemoWorkspace(props.businessId))
    return <ManualOrders key={props.businessId + String(props.checkoutOnly)} {...props} />
  return <DemoOrders {...props} />
}
function DemoOrders({ businessId, menuButton, checkoutOnly = false }: OrdersPageProps) {
  const { t } = useTranslation('orders')
  const { filters, updateFilters, clearFilters, hasActiveFilters } = useOrderFilters()
  const ordersQuery = useOrders(businessId, filters, !checkoutOnly)
  const productsQuery = useOrderProducts(businessId)
  const mutations = useOrderMutations(businessId)

  const [action, setAction] = useState<{
    id: string
    mode: 'edit' | 'delete'
    businessId: string
  } | null>(null)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(() =>
    new URLSearchParams(window.location.search).get('order'),
  )
  const [screenshotOrderId, setScreenshotOrderId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [actionFeedback, setActionFeedback] = useState<string | null>(null)

  const allOrders = ordersQuery.data?.allOrders ?? []
  const actionOrder =
    action?.businessId === businessId
      ? allOrders.find((order) => order.id === action.id)
      : undefined
  const filteredOrders = ordersQuery.data?.orders ?? []
  const selectedOrder: Order | null =
    allOrders.find((order) => order.id === selectedOrderId) ?? null
  const screenshotOrder: Order | null =
    allOrders.find((order) => order.id === screenshotOrderId) ?? null

  const handleConfirmTelegramOrder = async (orderId: string) => {
    const confirmed = await mutations.confirmTelegramOrder.mutateAsync(orderId)
    setActionFeedback(t('feedback.telegramConfirmed', { orderNumber: confirmed.orderNumber }))
  }

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    const updated = await mutations.updateStatus.mutateAsync({ orderId, status })
    setActionFeedback(
      t('feedback.statusUpdated', {
        orderNumber: updated.orderNumber,
        status: t(`statuses.${updated.orderStatus}`),
      }),
    )
  }

  const handleVerifyPayment = async (orderId: string) => {
    const updated = await mutations.verifyPayment.mutateAsync(orderId)
    setActionFeedback(t('feedback.paymentVerified', { orderNumber: updated.orderNumber }))
  }

  const handleCreateManualOrder = async (payload: CreateManualOrderPayload) => {
    const created = await mutations.createOrder.mutateAsync(payload)
    setActionFeedback(t('feedback.orderCreated', { orderNumber: created.orderNumber }))
  }

  const handleExport = (format: 'csv' | 'excel', scope: 'all' | 'filtered') => {
    const rows = scope === 'all' ? allOrders : filteredOrders
    downloadOrdersExport(rows, format, scope)
  }

  return (
    <div className="order-workspace">
      <PageHeader
        menuButton={menuButton}
        title={t('title')}
        actions={
          <Button
            type="button"
            disabled={productsQuery.isPending}
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('actions.createManualOrder')}
          </Button>
        }
      />

      <div className="p-panel md:p-6">
        <div className="@container mx-auto max-w-6xl space-y-5">
          {actionFeedback ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-between gap-3 rounded-ds-base border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 text-sm text-[var(--color-success)]"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{actionFeedback}</span>
              </div>
              <Button
                variant="link"
                size="sm"
                type="button"
                onClick={() => setActionFeedback(null)}
              >
                {t('actions.dismiss')}
              </Button>
            </div>
          ) : null}

          <OrderOverviewCards overview={ordersQuery.data?.overview} />

          <OrderFiltersBar
            filters={filters}
            hasActiveFilters={hasActiveFilters}
            onUpdateFilters={updateFilters}
            onClearFilters={clearFilters}
            onExport={handleExport}
            totalCount={allOrders.length}
            filteredCount={filteredOrders.length}
          />

          {ordersQuery.isLoading ? (
            <LoadingState label={t('states.loading')} />
          ) : ordersQuery.isError ? (
            <ErrorState
              title={t('states.errorTitle')}
              description={t('states.errorDescription')}
              retryLabel={t('actions.retry')}
              onRetry={() => void ordersQuery.refetch()}
            />
          ) : filteredOrders.length === 0 ? (
            <EmptyState
              title={t('empty')}
              description={t('states.emptyDescription')}
              action={
                hasActiveFilters ? (
                  <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
                    {t('filters.clear')}
                  </Button>
                ) : (
                  <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
                    {t('actions.createManualOrder')}
                  </Button>
                )
              }
            />
          ) : (
            <OrderTable
              onAction={(order, mode) => setAction({ id: order.id, mode, businessId })}
              orders={filteredOrders}
              onViewOrder={(order) => setSelectedOrderId(order.id)}
              onConfirmTelegramOrder={(orderId) => void handleConfirmTelegramOrder(orderId)}
              confirmingOrderId={
                mutations.confirmTelegramOrder.isPending
                  ? (mutations.confirmTelegramOrder.variables ?? null)
                  : null
              }
            />
          )}
        </div>
      </div>
      <OrderDetailsDrawer
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrderId(null)
        }}
        onStatusChange={(orderId, status) => void handleStatusChange(orderId, status)}
        onConfirmTelegramOrder={(orderId) => void handleConfirmTelegramOrder(orderId)}
        onVerifyPayment={(orderId) => void handleVerifyPayment(orderId)}
        onOpenFullScreenshot={(order) => setScreenshotOrderId(order.id)}
        isUpdating={
          mutations.updateStatus.isPending ||
          mutations.confirmTelegramOrder.isPending ||
          mutations.verifyPayment.isPending
        }
      />

      {action && actionOrder && (
        <OrderActionDialog
          products={productsQuery.data ?? []}
          order={actionOrder}
          mode={action.mode}
          pending={mutations.changeOrder.isPending}
          onClose={() => setAction(null)}
          onSave={(change) =>
            mutations.changeOrder.mutate(
              { orderId: actionOrder.id, change },
              {
                onSuccess: () => {
                  setAction(null)
                  setActionFeedback(null)
                },
              },
            )
          }
        />
      )}
      <PaymentScreenshotModal
        key={businessId + ':' + screenshotOrderId}
        onPhotoChange={(orderId, paymentScreenshot) =>
          mutations.changeOrder.mutate(
            { orderId, change: { paymentScreenshot } },
            { onSuccess: () => setActionFeedback(null) },
          )
        }
        saving={mutations.changeOrder.isPending}
        order={screenshotOrder}
        open={Boolean(screenshotOrder)}
        onOpenChange={(open) => {
          if (!open) setScreenshotOrderId(null)
        }}
        onVerifyPayment={(orderId) => void handleVerifyPayment(orderId)}
        isVerifying={mutations.verifyPayment.isPending}
      />

      <CreateManualOrderDialog
        key={productsQuery.data?.[0]?.id}
        live={!isDemoWorkspace(businessId)}
        open={createOpen}
        onOpenChange={setCreateOpen}
        products={productsQuery.data ?? []}
        onSubmitOrder={handleCreateManualOrder}
        isSubmitting={mutations.createOrder.isPending}
      />
    </div>
  )
}
