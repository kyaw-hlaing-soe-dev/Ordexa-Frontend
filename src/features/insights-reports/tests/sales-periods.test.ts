import { expect, it } from 'vitest'
import { groupSales } from '../sales-periods'
it('groups Yangon dates at Mondays and month boundaries including zero days', () => {
  const data = [
    { date: '2026-01-31', sales: 100 },
    { date: '2026-02-01', sales: 20 },
    { date: '2026-02-02', sales: 0 },
  ]
  expect(groupSales(data, 'week').map((p) => p.sales)).toEqual([120, 0])
  expect(groupSales(data, 'month').map((p) => p.sales)).toEqual([100, 20])
})
