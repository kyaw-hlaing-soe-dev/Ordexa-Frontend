import { expect, it } from 'vitest'
import { getYangonDateKey, addDays, isDateKey } from './date'

it('uses the same Yangon midnight for reports and order filters', () => {
  expect(getYangonDateKey('2026-12-31T17:29:59Z')).toBe('2026-12-31')
  expect(getYangonDateKey('2026-12-31T17:30:00Z')).toBe('2027-01-01')
  expect(addDays('2027-01-01', -1)).toBe('2026-12-31')
  expect(isDateKey('2026-02-29')).toBe(false)
})
