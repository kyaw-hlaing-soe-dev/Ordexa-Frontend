import { expect, it } from 'vitest'
import { canOpenModule } from './navigation'
it.each(['members', 'sales-assistant', 'marketing-planner'])(
  'keeps %s owner only in live shops',
  (path) => {
    expect(canOpenModule(path, 'STAFF')).toBe(false)
    expect(canOpenModule(path, 'MANAGER')).toBe(false)
    expect(canOpenModule(path, 'OWNER')).toBe(true)
    expect(canOpenModule(path)).toBe(true)
  },
)
it('keeps checkout available without exposing reporting or customer management to staff', () => {
  for (const path of ['dashboard', 'orders', 'products'])
    expect(canOpenModule(path, 'STAFF')).toBe(true)
  for (const path of ['performance', 'marketing-analyst', 'customers']) {
    expect(canOpenModule(path, 'STAFF')).toBe(false)
    expect(canOpenModule(path, 'MANAGER')).toBe(true)
  }
})
