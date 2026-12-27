import { useTranslation } from 'react-i18next'
import { CircleCheck, Clock, Package, Check, CircleX, CircleDashed } from 'lucide-react'
import type {
  OrderSource,
  OrderStatus,
  PaymentStatus,
  PaymentVerificationStatus,
} from '../types/order.types'

const icons = {
  Pending: Clock,
  Confirmed: Check,
  Processing: Package,
  Delivered: CircleCheck,
  Cancelled: CircleX,
}
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useTranslation('orders')
  const Icon = icons[status]
  return (
    <span className="order-state" data-state={status}>
      <Icon size={15} aria-hidden />
      {t(`statuses.${status}`)}
    </span>
  )
}
export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const { t } = useTranslation('orders')
  return (
    <span className="text-sm font-medium text-text-body">{t(`paymentStatuses.${status}`)}</span>
  )
}
export function OrderSourceBadge({ source }: { source: OrderSource }) {
  const { t } = useTranslation('orders')
  return (
    <span className="text-xs font-normal text-text-secondary">
      {t(source === 'Telegram Bot' ? 'sources.telegramBot' : 'sources.manual')}
    </span>
  )
}
export function ScreenshotVerificationBadge({ status }: { status: PaymentVerificationStatus }) {
  const { t } = useTranslation('orders')
  const Icon = status === 'Verified' ? CircleCheck : status === 'Pending' ? Clock : CircleDashed
  return (
    <span className="order-state" data-state={status}>
      <Icon size={15} aria-hidden />
      {t(
        status === 'Verified'
          ? 'verification.verified'
          : status === 'Pending'
            ? 'verification.pending'
            : 'verification.notRequired',
      )}
    </span>
  )
}
