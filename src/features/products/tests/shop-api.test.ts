import { beforeEach, describe, expect, it, vi } from 'vitest'

const client = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() }))
vi.mock('@/shared/api/client', () => ({ apiClient: client }))

import { listCustomers } from '../api/customers.api'
import { saveCatalog } from '../api/catalog'
import { adjustInventory, listProducts, listStockMovements } from '../api/products.api'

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

describe('catalog writes', () => {
  const row = {
    id: 'variant',
    productId: 'parent',
    name: 'Tee',
    sku: 'TEE',
    price: '100',
    remaining: 2,
    reorder: 5,
    category: null,
    warehouses: [],
  }
  const variant = {
    sku: 'LIN-1',
    price: '12500',
    stock: 12,
    options: [{ name: 'Fit', value: 'Slim' }],
  }
  beforeEach(() => {
    vi.clearAllMocks()
    client.post.mockResolvedValue({ data: {} })
    client.patch.mockResolvedValue({ data: {} })
  })
  it('sends a real SKU, MMK price and stock with scoped IDs', async () => {
    await saveCatalog(
      'shop',
      {
        action: 'create',
        name: 'အင်္ကျီ',
        categoryId: 'shirts',
        warehouseId: 'default',
        reorder: 4,
        variants: [variant],
      },
      'key',
    )
    expect(client.post).toHaveBeenCalledWith(
      '/businesses/shop/products/batch',
      {
        name: 'အင်္ကျီ',
        categoryId: 'shirts',
        warehouseId: 'default',
        reorder: 4,
        variants: [variant],
      },
      { idempotencyKey: 'key' },
    )
  })
  it('sends one atomic batch with separate warehouse thresholds', async () => {
    const variants = [
      variant,
      { ...variant, sku: 'LIN-2', options: [{ name: 'Fit', value: 'Wide' }] },
    ]
    await saveCatalog(
      'shop',
      { action: 'create', name: 'Shirt', reorder: 4, locationAlerts: { main: 0 }, variants },
      'key',
    )
    expect(client.post).toHaveBeenCalledTimes(1)
    expect(client.post).toHaveBeenCalledWith(
      '/businesses/shop/products/batch',
      expect.objectContaining({ variants, locationAlerts: { main: 0 } }),
      { idempotencyKey: 'key' },
    )
  })
  it('separates parent updates from price changes', async () => {
    await saveCatalog(
      'shop',
      { action: 'product', row, name: 'New', categoryId: null },
      'parent-key',
    )
    await saveCatalog('shop', { action: 'edit', row, sku: 'NEW', price: '2000' }, 'price-key')
    expect(client.patch).toHaveBeenCalledWith(
      '/businesses/shop/products/parent',
      { name: 'New', categoryId: null },
      { idempotencyKey: 'parent-key' },
    )
    expect(client.patch).toHaveBeenCalledWith(
      '/businesses/shop/products/parent/variants/variant',
      { sku: 'NEW', price: '2000' },
      { idempotencyKey: 'price-key' },
    )
  })
  it('passes a single variant filter to the stock history endpoint', async () => {
    client.get.mockResolvedValue({ data: [] })
    await listStockMovements('shop', undefined, 'variant')
    expect(client.get).toHaveBeenCalledWith(
      '/businesses/shop/inventory/movements?variantId=variant',
    )
  })
})
