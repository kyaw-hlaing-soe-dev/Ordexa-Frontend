import { expect, it } from 'vitest'
import type { Receipt } from '../api/manual'
import { orderBalances } from '../utils/order-balances'
it('separates courier collections, payments and actual refunds', () => {
  const row = (payment: string, refunded = 0) =>
    ({ totalAmount: 50000, orderStatus: 'Delivered', workflow: { payment, refunded } }) as Receipt
  expect(orderBalances([row('courier')])).toEqual({
    customer: 0n,
    courier: 50000n,
    received: 0n,
    refunded: 0n,
  })
  expect(orderBalances([row('settled', 12000), row('due'), row('review')])).toEqual({
    customer: 50000n,
    courier: 0n,
    received: 50000n,
    refunded: 12000n,
  })
})
