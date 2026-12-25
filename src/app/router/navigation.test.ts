import { expect, it } from 'vitest'
import { canOpenModule, findDestination } from './navigation'

it.each(['marketing-analyst', 'marketing-planner', 'performance'])(
  'removes %s from workspace destinations',
  (path) => {
    expect(findDestination(path)).toBeUndefined()
  },
)

it.each(['members', 'sales-assistant'])('keeps %s owner only in live shops', (path) => {
  expect(canOpenModule(path, 'STAFF')).toBe(false)
  expect(canOpenModule(path, 'MANAGER')).toBe(false)
  expect(canOpenModule(path, 'OWNER')).toBe(true)
  expect(canOpenModule(path)).toBe(true)
})
it('keeps checkout available without exposing customer management to staff', () => {
  for (const path of ['dashboard', 'orders', 'products'])
    expect(canOpenModule(path, 'STAFF')).toBe(true)
  expect(canOpenModule('customers', 'STAFF')).toBe(false)
  expect(canOpenModule('customers', 'MANAGER')).toBe(true)
})
