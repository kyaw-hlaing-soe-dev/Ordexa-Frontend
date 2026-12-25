import { beforeEach, describe, expect, it, vi } from 'vitest'

const client = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
}))
vi.mock('@/shared/api/client', () => ({ apiClient: client }))

import { adminApi } from '../api/admin.api'

describe('live admin API mutations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    client.get.mockResolvedValue({ data: [] })
  })

  it('sends suspension reasons to the protected user endpoint', async () => {
    client.get.mockImplementation((path: string) => {
      if (path.endsWith('/me')) return Promise.resolve({ data: { userId: 'admin' } })
      if (path.endsWith('/settings'))
        return Promise.resolve({
          data: {
            name: 'Ordexa',
            language: 'my',
            currency: 'MMK',
            timezone: 'Asia/Yangon',
            registration: true,
            defaultActive: true,
            defaults: { monthly: 500, analyst: 200, planner: 100, assistant: 300, enabled: true },
            analyst: true,
            planner: true,
            assistant: true,
          },
        })
      return Promise.resolve({ data: [] })
    })

    await adminApi.change({
      type: 'suspend',
      kind: 'user',
      id: 'user-id',
      reason: 'Policy review',
    })

    expect(client.post).toHaveBeenCalledWith('/admin/users/user-id/suspend', {
      reason: 'Policy review',
    })
  })

  it('does not send unsupported role changes to production', async () => {
    await expect(adminApi.change({ type: 'role', id: 'user-id', role: 'VIEWER' })).rejects.toThrow(
      'unsupported',
    )
    expect(client.patch).not.toHaveBeenCalled()
  })

  it('updates the enforced monthly business quota without claiming per-feature limits', async () => {
    client.patch.mockResolvedValue({ data: {} })
    client.get.mockImplementation((path: string) => {
      if (path.endsWith('/me')) return Promise.resolve({ data: { userId: 'admin' } })
      if (path.endsWith('/settings'))
        return Promise.resolve({
          data: {
            name: 'Ordexa',
            language: 'my',
            currency: 'MMK',
            timezone: 'Asia/Yangon',
            registration: true,
            defaultActive: true,
            defaults: { monthly: 500, analyst: 200, planner: 100, assistant: 300, enabled: true },
            analyst: true,
            planner: true,
            assistant: true,
          },
        })
      if (path.endsWith('/ai-usage'))
        return Promise.resolve({
          data: [],
          available: true,
          features: ['analyst', 'planner'],
        })
      return Promise.resolve({ data: [] })
    })

    await adminApi.change({
      type: 'limits',
      id: 'business-id',
      value: {
        monthly: 300,
        analyst: 200,
        planner: 100,
        assistant: 300,
        enabled: true,
      },
    })

    expect(client.patch).toHaveBeenCalledWith('/admin/businesses/business-id/ai-limits', {
      enabled: true,
      monthlyRequestLimit: 300,
    })
  })
})
