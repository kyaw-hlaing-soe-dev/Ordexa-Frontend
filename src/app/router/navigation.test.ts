import { expect, it } from 'vitest'
import { canOpenModule, findDestination, WORKSPACE_GROUPS } from './navigation'

it('places Sales Overview under Insights & Reports before Management', () => {
  expect(WORKSPACE_GROUPS.map((group) => group.en)).toEqual([
    'Overview',
    'Sales & Operations',
    'Insights & Reports',
    'Management',
  ])
  expect(WORKSPACE_GROUPS[2]?.items.map((item) => item.path)).toEqual(['sales-overview'])
  expect(findDestination('sales-overview')?.en).toBe('Sales Overview')
})

it('does not expose Sales Overview to staff', () => {
  expect(canOpenModule('sales-overview', 'STAFF')).toBe(false)
  expect(canOpenModule('sales-overview', 'MANAGER')).toBe(true)
  expect(canOpenModule('sales-overview', 'OWNER')).toBe(true)
})

it.each(['marketing-analyst', 'marketing-planner', 'performance'])(
  'removes %s from workspace destinations',
  (path) => {
    expect(findDestination(path)).toBeUndefined()
  },
)

it.each(['members'])('keeps %s owner only in live shops', (path) => {
  expect(canOpenModule(path, 'STAFF')).toBe(false)
  expect(canOpenModule(path, 'MANAGER')).toBe(false)
  expect(canOpenModule(path, 'OWNER')).toBe(true)
  expect(canOpenModule(path)).toBe(true)
})
it('allows active staff and managers to access their Telegram connection', () => {
  expect(canOpenModule('sales-assistant', 'STAFF')).toBe(true)
  expect(canOpenModule('sales-assistant', 'MANAGER')).toBe(true)
})
it('lets staff choose their own interface language in settings', () => {
  expect(canOpenModule('settings', 'STAFF')).toBe(true)
})

it('keeps checkout available without exposing customer management to staff', () => {
  for (const path of ['dashboard', 'orders', 'products'])
    expect(canOpenModule(path, 'STAFF')).toBe(true)
  expect(canOpenModule('customers', 'STAFF')).toBe(false)
  expect(canOpenModule('customers', 'MANAGER')).toBe(true)
})
