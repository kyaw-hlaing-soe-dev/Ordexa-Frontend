import { expect, it } from 'vitest'
import { DEV_ONLY_SALES_OVERVIEW_DATA } from '../sales-overview.mock'
import {
  filterSalesTransactions,
  previousPeriod,
  normalizeSalesDatePreset,
  resolveSalesDateBounds,
} from '../sales-overview-date'
import type { SalesDateRange } from '../sales-overview.types'

const NOW = new Date('2026-12-25T06:30:00.000Z')
const range = (preset: SalesDateRange['preset']): SalesDateRange => ({
  preset,
  startDate: '',
  endDate: '',
})

it.each([
  ['rolling7', '2026-12-19', '2026-12-25'],
  ['rolling30', '2026-11-26', '2026-12-25'],
  ['today', '2026-12-25', '2026-12-25'],
  ['week', '2026-12-21', '2026-12-25'],
  ['month', '2026-12-01', '2026-12-25'],
  ['quarter', '2026-10-01', '2026-12-25'],
  ['year', '2026-01-01', '2026-12-25'],
] as const)('resolves the %s range using Yangon calendar dates', (preset, startDate, endDate) => {
  expect(resolveSalesDateBounds(range(preset), NOW)).toEqual({ startDate, endDate })
})

it('filters all orders inclusively for each preset', () => {
  expect(
    filterSalesTransactions(DEV_ONLY_SALES_OVERVIEW_DATA.transactions, range('today'), NOW),
  ).toHaveLength(0)
  expect(
    filterSalesTransactions(DEV_ONLY_SALES_OVERVIEW_DATA.transactions, range('week'), NOW),
  ).toHaveLength(4)
  expect(
    filterSalesTransactions(DEV_ONLY_SALES_OVERVIEW_DATA.transactions, range('month'), NOW),
  ).toHaveLength(7)
  expect(
    filterSalesTransactions(DEV_ONLY_SALES_OVERVIEW_DATA.transactions, range('quarter'), NOW),
  ).toHaveLength(7)
  expect(
    filterSalesTransactions(DEV_ONLY_SALES_OVERVIEW_DATA.transactions, range('year'), NOW),
  ).toHaveLength(7)
})

it('accepts the previous URL preset values for existing bookmarked ranges', () => {
  expect(normalizeSalesDatePreset('last7Days')).toBe('week')
  expect(normalizeSalesDatePreset('thisMonth')).toBe('month')
  expect(normalizeSalesDatePreset('thisYear')).toBe('year')
})

it('filters an inclusive custom range and returns no records for incomplete or reversed ranges', () => {
  expect(
    filterSalesTransactions(
      DEV_ONLY_SALES_OVERVIEW_DATA.transactions,
      { preset: 'custom', startDate: '2026-12-20', endDate: '2026-12-22' },
      NOW,
    ),
  ).toHaveLength(3)
  expect(
    filterSalesTransactions(
      DEV_ONLY_SALES_OVERVIEW_DATA.transactions,
      { preset: 'custom', startDate: '2026-12-23', endDate: '2026-12-22' },
      NOW,
    ),
  ).toHaveLength(0)
  expect(
    filterSalesTransactions(
      DEV_ONLY_SALES_OVERVIEW_DATA.transactions,
      { preset: 'custom', startDate: '2026-12-20', endDate: '' },
      NOW,
    ),
  ).toHaveLength(0)
})

it('compares equal, non-overlapping periods across leap day', () => {
  expect(previousPeriod({ startDate: '2024-03-01', endDate: '2024-03-03' })).toEqual({
    startDate: '2024-02-27',
    endDate: '2024-02-29',
  })
})
