import type { Receipt } from '../api/manual'
import type { Translate } from '../types/translate'
export const needsRefund = (r: Receipt) =>
  Boolean(
    r.workflow.pending ||
    (r.orderStatus === 'Cancelled' &&
      r.workflow.payment === 'paid' &&
      r.items.some((i) => (r.workflow.units?.[i.productId] ?? 0) < i.quantity) &&
      Number(r.totalAmount) > (r.workflow.refunded ?? 0)),
  )

export function orderQueue(rows: Receipt[], filter: string, search: string, t: Translate) {
  const groups = [
    { id: 'all', title: t('All', 'အားလုံး'), match: () => true },
    {
      id: 'review',
      title: t('To review', 'စစ်ရန်'),
      match: (r: Receipt) =>
        r.orderStatus === 'Pending' ||
        (r.orderStatus === 'Delivered' && ['due', 'courier'].includes(r.workflow.payment)) ||
        needsRefund(r) ||
        r.workflow.shipping === 'received',
    },
    {
      id: 'ship',
      title: t('Delivery', 'ပို့ရန်'),
      match: (r: Receipt) => ['Confirmed', 'Processing'].includes(r.orderStatus),
    },
    {
      id: 'closed',
      title: t('Closed', 'ပြီးဆုံး'),
      match: (r: Receipt) =>
        ['Cancelled', 'Delivered'].includes(r.orderStatus) &&
        !needsRefund(r) &&
        (r.orderStatus === 'Cancelled' || ['paid', 'settled'].includes(r.workflow.payment)),
    },
  ]

  const visible = rows
    .filter(groups.find((g) => g.id === filter)?.match ?? (() => true))
    .filter((r) =>
      search.startsWith('@')
        ? r.workflow.payment === 'courier' &&
          (r.workflow.courierKey ?? r.workflow.courier?.toLowerCase()) === search.slice(1)
        : [r.customerName, r.phone, r.orderNumber, r.workflow.courier]
            .join(' ')
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
    )

  const balances = new Map<string, bigint>()
  for (const r of rows) {
    if (r.workflow.payment === 'courier' && r.workflow.courier) {
      const key = r.workflow.courierKey ?? r.workflow.courier.toLowerCase()
      balances.set(key, (balances.get(key) ?? 0n) + BigInt(r.totalAmount))
    }
  }

  return { visible, groups, balances }
}
