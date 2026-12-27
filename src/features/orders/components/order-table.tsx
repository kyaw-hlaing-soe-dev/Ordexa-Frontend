import { Table } from '@/shared/components/data-table/table'
import { useTranslation } from 'react-i18next'
import { Check, Eye, Pencil, Trash2 } from 'lucide-react'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { Button } from '@/shared/components/ui/button'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { formatYangonDateTime } from '@/shared/lib/date'
import type { Order } from '../types/order.types'
import { OrderSourceBadge, OrderStatusBadge, PaymentStatusBadge } from './order-status-badge'

interface OrderTableProps {
  orders: Order[]
  onAction: (order: Order, mode: 'edit' | 'delete') => void
  onViewOrder: (order: Order) => void
  onConfirmTelegramOrder: (orderId: string) => void
  confirmingOrderId?: string | null
}

function summarizeProducts(order: Order): string {
  if (order.items.length === 0) return '—'
  const first = order.items[0]
  if (order.items.length === 1) {
    return `${first.productName} ×${first.quantity}`
  }
  return `${first.productName} ×${first.quantity} (+${order.items.length - 1})`
}

export function OrderTable({
  orders,
  onAction,
  onViewOrder,
  onConfirmTelegramOrder,
  confirmingOrderId,
}: OrderTableProps) {
  const { t, i18n } = useTranslation('orders')
  const lang = i18n.resolvedLanguage === 'my' ? 'my' : 'en'

  const my = lang === 'my'
  const actions = (order: Order) => (
    <div className="inline-flex items-center gap-0.5">
      {order.source === 'Telegram Bot' && order.orderStatus === 'Pending' ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="whitespace-nowrap gap-1"
          disabled={confirmingOrderId === order.id}
          onClick={() => onConfirmTelegramOrder(order.id)}
          aria-label={`${t('actions.confirmOrder')} ${order.orderNumber}`}
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {t('actions.confirmOrder')}
        </Button>
      ) : null}
      {(
        [
          [Eye, t('actions.viewDetails'), () => onViewOrder(order)],
          [Pencil, my ? 'ပြင်ဆင်ရန်' : 'Edit', () => onAction(order, 'edit')],
          [Trash2, my ? 'ဖျက်ရန်' : 'Delete', () => onAction(order, 'delete')],
        ] as const
      ).map(([Icon, label, click]) => (
        <Button
          key={label}
          type="button"
          size="icon"
          variant="ghost"
          className="size-9"
          onClick={click}
          title={label}
          aria-label={`${label} ${order.orderNumber}`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </Button>
      ))}
    </div>
  )
  return (
    <>
      <WorkspaceCard
        className="hidden @5xl:block overflow-hidden rounded-lg"
        contentClassName="overflow-x-auto p-0 sm:p-0"
      >
        <Table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border-card)] bg-[var(--color-surface-shell)] text-xs font-semibold text-[var(--color-label)]">
              <th className="whitespace-nowrap px-3 py-2.5">{t('table.orderId')}</th>

              <th className="whitespace-nowrap px-3 py-2.5">{t('table.customerName')}</th>

              <th className="whitespace-nowrap px-3 py-2.5">{t('table.products')}</th>
              <th className="whitespace-nowrap px-3 py-2.5 text-right">{t('table.totalAmount')}</th>
              <th className="whitespace-nowrap px-3 py-2.5">{t('table.orderStatus')}</th>
              <th className="whitespace-nowrap px-3 py-2.5">{t('table.paymentStatus')}</th>
              <th className="whitespace-nowrap px-3 py-2.5 text-right">{t('table.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border-card)]">
            {orders.map((order) => {
              return (
                <tr key={order.id} className="transition-colors hover:bg-[var(--color-row-hover)]">
                  <td className="whitespace-nowrap px-3 py-2.5 font-medium text-[var(--color-text-body)]">
                    <button
                      type="button"
                      className="font-semibold hover:underline"
                      onClick={() => onViewOrder(order)}
                    >
                      {order.orderNumber}
                    </button>
                    <div className="type-secondary font-normal">
                      {formatYangonDateTime(order.createdAt, lang)}
                    </div>
                  </td>
                  <td className="min-w-36 wrap-anywhere px-3 py-2.5">
                    <div className="font-medium text-[var(--color-text-body)]">
                      {order.customerName}
                    </div>
                    <OrderSourceBadge source={order.source} />
                  </td>
                  <td className="wrap-anywhere max-w-52 px-3 py-2.5 text-[var(--color-text-body)]">
                    <span className="line-clamp-2">{summarizeProducts(order)}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-medium text-[var(--color-text-body)]">
                    <MoneyDisplay amount={order.totalAmount} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <OrderStatusBadge status={order.orderStatus} />
                  </td>

                  <td className="whitespace-nowrap px-3 py-2.5">
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right">{actions(order)}</td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      </WorkspaceCard>

      <div className="grid gap-3 @5xl:hidden">
        {orders.map((order) => {
          return (
            <WorkspaceCard
              key={order.id}
              contentClassName="space-y-3 wrap-anywhere text-sm p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <button
                    type="button"
                    onClick={() => onViewOrder(order)}
                    className="font-semibold hover:underline"
                  >
                    {order.orderNumber}
                  </button>
                  <p className="text-xs text-[var(--color-muted-text)]">
                    {formatYangonDateTime(order.createdAt, lang)}
                  </p>
                </div>
                <OrderStatusBadge status={order.orderStatus} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-[var(--color-text-body)]">{order.customerName}</p>
                </div>
                <OrderSourceBadge source={order.source} />
              </div>

              <p className="text-xs text-[var(--color-label)]">{summarizeProducts(order)}</p>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-card)] pt-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <MoneyDisplay
                    amount={order.totalAmount}
                    className="font-semibold text-[var(--color-text-body)]"
                  />
                  <PaymentStatusBadge status={order.paymentStatus} />
                </div>

                {actions(order)}
              </div>
            </WorkspaceCard>
          )
        })}
      </div>
    </>
  )
}
