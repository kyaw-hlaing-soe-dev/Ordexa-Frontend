import { Table } from '@/shared/components/data-table/table'
import { useTranslation } from 'react-i18next'
import { Check, CheckCircle2, Image as ImageIcon } from 'lucide-react'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { formatYangonDateTime } from '@/shared/lib/date'
import { ORDER_STATUSES } from '../schemas/order.schema'
import type { Order, OrderStatus } from '../types/order.types'
import {
  OrderSourceBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
  ScreenshotVerificationBadge,
} from './order-status-badge'

interface OrderDetailsDrawerProps {
  order: Order | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onStatusChange: (orderId: string, status: OrderStatus) => void
  onConfirmTelegramOrder: (orderId: string) => void
  onVerifyPayment: (orderId: string) => void
  onOpenFullScreenshot: (order: Order) => void
  isUpdating?: boolean
}

export function OrderDetailsDrawer({
  order,
  open,
  onOpenChange,
  onStatusChange,
  onConfirmTelegramOrder,
  onVerifyPayment,
  onOpenFullScreenshot,
  isUpdating = false,
}: OrderDetailsDrawerProps) {
  const { t, i18n } = useTranslation('orders')
  const lang = i18n.resolvedLanguage === 'my' ? 'my' : 'en'

  if (!order) return null

  const canConfirmTelegram = order.source === 'Telegram Bot' && order.orderStatus === 'Pending'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-order-dialog=""
        closeLabel={t('actions.close')}
        className="fixed inset-y-0 right-0 left-auto top-0 flex h-dvh max-h-dvh w-full max-w-xl translate-x-0 translate-y-0 flex-col gap-5 overflow-y-auto rounded-none border-y-0 border-r-0 border-l border-[var(--color-border-card)] p-panel sm:p-6 wrap-anywhere sm:rounded-l-ds-xl"
      >
        <DialogHeader className="pr-8">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle>{order.orderNumber}</DialogTitle>
            <OrderStatusBadge status={order.orderStatus} />
            <OrderSourceBadge source={order.source} />
          </div>
          <DialogDescription>{formatYangonDateTime(order.createdAt, lang)}</DialogDescription>
        </DialogHeader>

        {/* 1. Order Information & Actions */}
        <section className="space-y-3 rounded-ds-base border border-[var(--color-border-card)] bg-[var(--color-surface-subtle)] p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-text)]">
            {t('details.orderInfo')}
          </h3>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[var(--color-label)]">
                {t('table.orderStatus')}:
              </span>
              <Select
                value={order.orderStatus}
                disabled={isUpdating}
                onValueChange={(value) => onStatusChange(order.id, value as OrderStatus)}
              >
                <SelectTrigger className="h-8 w-36" aria-label={t('table.orderStatus')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {t(`statuses.${status}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {canConfirmTelegram ? (
              <Button
                type="button"
                size="sm"
                className="whitespace-nowrap gap-1"
                disabled={isUpdating}
                onClick={() => onConfirmTelegramOrder(order.id)}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {t('actions.confirmOrder')}
              </Button>
            ) : null}
          </div>
        </section>

        {/* 2. Customer Information */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-text)]">
            {t('details.customerInfo')}
          </h3>
          <div className="grid grid-cols-1 gap-2 rounded-ds-base border border-[var(--color-border-card)] p-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-[var(--color-muted-text)]">{t('table.customerName')}</p>
              <p className="font-medium text-[var(--color-text-body)]">{order.customerName}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-muted-text)]">{t('table.phone')}</p>
              <p className="font-medium tabular-nums text-[var(--color-text-body)]">
                {order.phone}
              </p>
            </div>
            {order.telegramUsername ? (
              <div className="sm:col-span-2">
                <p className="text-xs text-[var(--color-muted-text)]">
                  {t('details.telegramHandle')}
                </p>
                <p className="font-medium text-[var(--color-suite-hover)]">
                  {order.telegramUsername}
                </p>
              </div>
            ) : null}
          </div>
        </section>

        {/* 3. Order Items */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-text)]">
            {t('details.orderItems')}
          </h3>
          <div className="overflow-hidden rounded-ds-base border border-[var(--color-border-card)]">
            <Table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border-card)] bg-[var(--color-surface-shell)] text-xs text-[var(--color-label)]">
                  <th className="px-3 py-2 text-left font-medium">{t('details.product')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('details.qty')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('details.unitPrice')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('details.lineTotal')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border-card)]">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 text-[var(--color-text-body)]">{item.productName}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{item.quantity}</td>
                    <td className="px-3 py-2 text-right">
                      <MoneyDisplay amount={item.unitPrice} />
                    </td>
                    <td className="px-3 py-2 text-right font-medium">
                      <MoneyDisplay amount={item.lineTotal} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </section>

        {/* 4. Pricing Details */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-text)]">
            {t('details.pricingDetails')}
          </h3>
          <div className="space-y-1.5 rounded-ds-base border border-[var(--color-border-card)] p-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--color-muted-text)]">{t('details.subtotal')}</span>
              <MoneyDisplay amount={order.subtotal} />
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-muted-text)]">{t('details.discount')}</span>
              <MoneyDisplay amount={order.discount} />
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-muted-text)]">{t('details.deliveryFee')}</span>
              <MoneyDisplay amount={order.deliveryFee} />
            </div>
            <div className="flex justify-between border-t border-[var(--color-border-card)] pt-1.5 font-semibold text-[var(--color-text-body)]">
              <span>{t('table.totalAmount')}</span>
              <MoneyDisplay amount={order.totalAmount} />
            </div>
          </div>
        </section>

        {/* 5. Payment Information & 6. Payment Screenshot */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-text)]">
            {t('details.paymentInfo')}
          </h3>
          <div className="space-y-3 rounded-ds-base border border-[var(--color-border-card)] p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-[var(--color-muted-text)]">
                  {t('details.paymentMethod')}
                </p>
                <p className="font-medium text-[var(--color-text-body)]">{order.paymentMethod}</p>
              </div>
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>

            {order.paymentScreenshot ? (
              <div className="space-y-2.5 border-t border-[var(--color-border-card)] pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--color-label)]">
                    {t('details.paymentScreenshot')}
                  </span>
                  <ScreenshotVerificationBadge
                    status={order.paymentScreenshot.verificationStatus}
                  />
                </div>

                <div className="flex items-center gap-3 rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface-shell)] p-2">
                  <img
                    src={order.paymentScreenshot.url}
                    alt={`${order.orderNumber} payment screenshot thumbnail`}
                    className="h-16 w-14 shrink-0 rounded-ds-sm border border-[var(--color-border-card)] object-cover"
                  />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="truncate font-medium text-[var(--color-text-body)]">
                      {order.paymentScreenshot.fileName}
                    </p>
                    {order.paymentScreenshot.referenceNo ? (
                      <p className="text-[var(--color-muted-text)]">
                        Ref: {order.paymentScreenshot.referenceNo}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onOpenFullScreenshot(order)}
                  >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('actions.viewFullScreenshot')}
                  </Button>

                  {order.paymentScreenshot.verificationStatus !== 'Verified' ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={isUpdating}
                      onClick={() => onVerifyPayment(order.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('actions.verifyPayment')}
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm font-medium">{t('details.paymentScreenshot')}</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onOpenFullScreenshot(order)}
                >
                  {lang === 'my' ? 'ဓာတ်ပုံတင်ရန်' : 'Upload photo'}
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* 7. Delivery Information */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-text)]">
            {t('details.deliveryInfo')}
          </h3>
          <div className="space-y-2 rounded-ds-base border border-[var(--color-border-card)] p-3 text-sm">
            <div>
              <p className="text-xs text-[var(--color-muted-text)]">{t('details.address')}</p>
              <p className="text-[var(--color-text-body)]">{order.deliveryAddress}</p>
            </div>
            {order.notes ? (
              <div>
                <p className="text-xs text-[var(--color-muted-text)]">{t('details.notes')}</p>
                <p className="text-[var(--color-label)]">{order.notes}</p>
              </div>
            ) : null}
          </div>
        </section>

        {/* 8. Order History */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted-text)]">
            {t('details.orderHistory')}
          </h3>
          <ol className="space-y-2 rounded-ds-base border border-[var(--color-border-card)] p-3 text-sm">
            {order.history.map((entry) => (
              <li
                key={entry.id}
                className="flex items-start justify-between gap-3 border-b border-[var(--color-border-card)] pb-2 last:border-b-0 last:pb-0"
              >
                <div>
                  <p className="font-medium text-[var(--color-text-body)]">{entry.note}</p>
                  <p className="text-xs text-[var(--color-muted-text)]">
                    {entry.actor} · {formatYangonDateTime(entry.timestamp, lang)}
                  </p>
                </div>
                <OrderStatusBadge status={entry.status} />
              </li>
            ))}
          </ol>
        </section>
      </DialogContent>
    </Dialog>
  )
}
