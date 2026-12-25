import { it, expect } from 'vitest'
import {
  addProduct,
  order,
  receive,
  reserve,
  balances,
  fulfill,
  authorize,
  resolveReturn,
  confirmOrder,
  cancelOrder,
} from '../utils/demo-inventory'
import { sample } from '../utils/sample'

const date = '2026-12-14'
const po = { sku: 'TEA-01', location: 'Yangon', units: 12, supplier: 'Delta Trading' }
const receipt = { units: 2, batch: 'Early', expiry: '2027-01-01', serial: 'A,B' }

it('rejects duplicate identifiers and enforces purchase and receiving limits', () => {
  const d = sample()
  expect(() => addProduct(d, d.products[0])).toThrow('duplicate')
  expect(() => order(d, { ...po, units: 11 })).toThrow('minimum')
  order(d, po)
  receive(d, 0, receipt)
  expect(() => receive(d, 0, receipt)).toThrow('serialError')
  expect(() => receive(d, 0, { ...receipt, units: 11 })).toThrow('excess')
  expect(d.purchases[0].received).toBe(2)
  receive(d, 0, { ...receipt, serial: '', units: 10 })
  expect(d.purchases[0].received).toBe(12)
})

it('allocates earliest expiry first, excluding expired and other locations', () => {
  const d = sample()
  order(d, po)
  receive(d, 0, receipt)
  receive(d, 0, { ...receipt, serial: '', expiry: '2020-01-01' })
  const read = () => balances(d, po.sku, po.location, date)
  expect(read()).toMatchObject({ hand: 24, free: 22, held: 0 })
  expect(() => reserve(d, po.sku, po.location, 23, date)).toThrow('shortage')
  reserve(d, po.sku, po.location, 3, date)
  expect(d.sales[1].picks.map((p) => d.lots[p.lot].serial)).toEqual(['A', 'B', ''])
  expect(read()).toMatchObject({ hand: 24, free: 19, held: 3 })
  fulfill(d, 1, 'cancel', date)
  expect(read().free).toBe(22)
})

it('picks FIFO in receipt order and prevents repeated sale or return deductions', () => {
  const d = sample()
  order(d, { ...po, sku: 'TEE-BK-M' })
  receive(d, 0, receipt)
  reserve(d, 'TEE-BK-M', 'Yangon', 1, date)
  expect(d.sales[1].picks[0].lot).toBe(0)
  fulfill(d, 0, 'pack', date)
  expect(d.lots[0].units).toBe(32)
  fulfill(d, 0, 'sell', date)
  expect(() => fulfill(d, 0, 'sell', date)).toThrow()
  expect(d.lots[0].units).toBe(28)
  authorize(d, 0, 0, 3, 'size')
  expect(() => authorize(d, 0, 0, 2, 'size')).toThrow('excess')
  authorize(d, 0, 0, 1, 'damaged')
  resolveReturn(d, 0, true, date)
  resolveReturn(d, 1, false, date)
  expect(() => resolveReturn(d, 0, true, date)).toThrow()
  expect(d.lots[0].units).toBe(31)
})

it('deducts stock on confirmation and restores it exactly once on cancellation', () => {
  const d = sample()
  const before = d.lots[0].units
  reserve(d, 'TEE-BK-M', 'Yangon', 2, date)

  confirmOrder(d, 1, date)
  expect(d.lots[0].units).toBe(before - 2)
  expect(() => confirmOrder(d, 1, date)).toThrow('invalid')

  cancelOrder(d, 1)
  expect(d.lots[0].units).toBe(before)
  expect(() => cancelOrder(d, 1)).toThrow('invalid')
})
