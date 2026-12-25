import { beforeEach, describe, expect, it, vi } from 'vitest'

const client = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn() }))
vi.mock('@/shared/api/client', () => ({ apiClient: client }))

import { employeesApi } from '../api/employees.api'

describe('employee API', () => {
  beforeEach(() => vi.clearAllMocks())

  it('scopes employee reads and updates to the selected business', async () => {
    client.get.mockResolvedValue({ data: [] })
    client.patch.mockResolvedValue({ data: { id: 'member-id' } })

    await employeesApi.list('business-id')
    await employeesApi.update('business-id', 'member-id', { role: 'MANAGER' })

    expect(client.get).toHaveBeenCalledWith('/businesses/business-id/members')
    expect(client.patch).toHaveBeenCalledWith('/businesses/business-id/members/member-id', {
      role: 'MANAGER',
    })
  })
})
