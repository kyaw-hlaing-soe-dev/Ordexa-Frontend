import { beforeEach, describe, expect, it, vi } from 'vitest'

const client = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() }))
vi.mock('@/shared/api/client', () => ({ apiClient: client }))

import { listCustomers } from '../api/customers.api'
import { adjustInventory, listProducts } from '../api/products.api'

describe('shop inventory APIs', () => {
  beforeEach(() => vi.clearAllMocks())

  it('scopes product and stock reads to the selected business', async () => {
    client.get.mockResolvedValue({ data: [] })

    await listProducts('business/one')

    expect(client.get).toHaveBeenCalledWith('/businesses/business%2Fone/products')
  })

  it('sends an idempotency key with inventory adjustments', async () => {
    client.post.mockResolvedValue({ data: { variantId: 'variant-id' } })

    await adjustInventory(
      'business-id',
      { variantId: 'variant-id', delta: -2, reason: 'Count correction' },
      'adjustment-key',
    )

    expect(client.post).toHaveBeenCalledWith(
      '/businesses/business-id/inventory/adjustments',
      { variantId: 'variant-id', delta: -2, reason: 'Count correction' },
      { idempotencyKey: 'adjustment-key' },
    )
  })

  it('encodes the customer search term in a tenant-scoped listing', async () => {
    client.get.mockResolvedValue({
      data: { items: [], page: 1, pageSize: 50, total: 0 },
    })

    await listCustomers('business-id', ' Su Myat ')

    expect(client.get).toHaveBeenCalledWith('/businesses/business-id/customers?q=Su+Myat')
  })

  it('passes customer pagination through to the backend', async () => {
    client.get.mockResolvedValue({
      data: { items: [], page: 2, pageSize: 50, total: 51 },
    })

    await listCustomers('business-id', '', 2)

    expect(client.get).toHaveBeenCalledWith('/businesses/business-id/customers?page=2')
  })
})
