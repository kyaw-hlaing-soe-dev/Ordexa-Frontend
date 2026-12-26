import type { Receipt } from '../api/manual'
export function orderBalances(rows: Receipt[]) {
  const totals = { customer: 0n, courier: 0n, received: 0n, refunded: 0n }
  for (const order of rows) {
    if (order.legacy) continue
    const { workflow: s } = order
    const amount = BigInt(order.totalAmount)
    if (s.payment === 'courier') totals.courier += amount
    else if (s.payment === 'settled' || s.payment === 'paid') {
      totals.received += amount
      totals.refunded += BigInt(s.refunded ?? 0)
    } else if (
      order.orderStatus !== 'Cancelled' &&
      s.payment !== 'review' &&
      !['returning', 'received'].includes(s.shipping ?? '')
    )
      totals.customer += amount
  }
  return totals
}
