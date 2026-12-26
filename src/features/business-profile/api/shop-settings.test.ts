import { beforeEach, describe, expect, it, vi } from 'vitest'

const client = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn() }))
vi.mock('@/shared/api/client', () => ({ apiClient: client }))

import {
  listShopSettingsWarehouses,
  loadShopSettings,
  saveShopSettings,
  type ShopSettings,
} from './shop-settings'

const value: ShopSettings = {
  paymentMethods: ['KPay', 'Cash on Delivery'],
  deliveryEnabled: true,
  defaultDeliveryFee: 2500,
  defaultWarehouseId: 'b0e2a1ad-61d7-4c69-8dc7-2c0f1274111d',
  orderPrefix: 'ORD',
}

describe('shop settings API', () => {
  beforeEach(() => vi.resetAllMocks())

  it('loads tenant-scoped settings and warehouses', async () => {
    client.get.mockResolvedValueOnce({ data: value }).mockResolvedValueOnce({ data: [] })
    await expect(loadShopSettings('business-id')).resolves.toEqual(value)
    await expect(listShopSettingsWarehouses('business-id')).resolves.toEqual([])
    expect(client.get).toHaveBeenNthCalledWith(1, '/businesses/business-id/profile/settings')
    expect(client.get).toHaveBeenNthCalledWith(2, '/businesses/business-id/warehouses')
  })

  it('saves validated settings and rejects malformed server responses', async () => {
    client.patch
      .mockResolvedValueOnce({ data: value })
      .mockResolvedValueOnce({ data: { ...value, defaultDeliveryFee: -1 } })
    await expect(saveShopSettings('business-id', value)).resolves.toEqual(value)
    await expect(saveShopSettings('business-id', value)).rejects.toThrow()
    expect(client.patch).toHaveBeenCalledWith('/businesses/business-id/profile/settings', value)
  })
})
