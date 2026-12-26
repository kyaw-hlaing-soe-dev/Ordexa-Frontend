import { apiClient } from '@/shared/api/client'

export interface ProductRow {
  id: string
  productId: string
  productName?: string
  name: string
  sku: string
  price: string
  remaining: number
  reorder: number
  category: string | null
  options?: { name: string; value: string }[]
  warehouses: {
    id: string
    code: string
    name: string
    isDefault: boolean
    available: number
    alertAt?: number
    reorder: number
  }[]
}

export interface ProductCategory {
  id: string
  name: string
  createdAt: string
}

export interface Warehouse {
  id: string
  code: string
  name: string
  isDefault: boolean
  createdAt?: string
}

export interface InventoryBalance {
  variantId: string
  productId: string
  sku: string
  name: string
  category: string | null
  price: string
  warehouse: Pick<Warehouse, 'id' | 'code' | 'name' | 'isDefault'>
  available: number
  reorder: number
}

export interface StockMovement {
  id: string
  variantId: string
  sku: string
  productName: string
  warehouseId: string
  warehouseName: string
  orderId: string | null
  reversalOfId: string | null
  delta: number
  reason: string
  createdAt: string
}

const business = (id: string) => '/businesses/' + encodeURIComponent(id)

export async function listProducts(id: string) {
  return (await apiClient.get<{ data: ProductRow[] }>(business(id) + '/products')).data
}

export async function listProductCategories(id: string) {
  return (await apiClient.get<{ data: ProductCategory[] }>(business(id) + '/products/categories'))
    .data
}

export async function listWarehouses(id: string) {
  return (await apiClient.get<{ data: Warehouse[] }>(business(id) + '/warehouses')).data
}

export async function listInventory(id: string, warehouseId?: string) {
  const query = warehouseId ? '?warehouseId=' + encodeURIComponent(warehouseId) : ''
  return (await apiClient.get<{ data: InventoryBalance[] }>(business(id) + '/inventory' + query))
    .data
}

export async function listStockMovements(id: string, warehouseId?: string, variantId?: string) {
  const params = new URLSearchParams()
  if (warehouseId) params.set('warehouseId', warehouseId)
  if (variantId) params.set('variantId', variantId)
  const query = params.size ? '?' + params.toString() : ''
  return (
    await apiClient.get<{ data: StockMovement[] }>(business(id) + '/inventory/movements' + query)
  ).data
}

export async function createProduct(
  id: string,
  input: {
    name: string
    sku: string
    label?: string
    price: string
    stock: number
    reorder: number
    categoryId?: string
    warehouseId?: string
  },
  idempotencyKey: string = crypto.randomUUID(),
) {
  return (
    await apiClient.post<{ data: { id: string; productId: string; sku: string } }>(
      business(id) + '/products',
      input,
      { idempotencyKey },
    )
  ).data
}

export async function updateProduct(
  id: string,
  productId: string,
  input: { name?: string; categoryId?: string | null },
  idempotencyKey: string = crypto.randomUUID(),
) {
  return (
    await apiClient.patch<{ data: { id: string; name: string; categoryId: string | null } }>(
      business(id) + '/products/' + encodeURIComponent(productId),
      input,
      { idempotencyKey },
    )
  ).data
}

export async function createProductCategory(
  id: string,
  name: string,
  idempotencyKey: string = crypto.randomUUID(),
) {
  return (
    await apiClient.post<{ data: ProductCategory }>(
      business(id) + '/products/categories',
      { name },
      { idempotencyKey },
    )
  ).data
}

export async function createWarehouse(
  id: string,
  input: { code: string; name: string },
  idempotencyKey: string = crypto.randomUUID(),
) {
  return (
    await apiClient.post<{ data: Warehouse }>(business(id) + '/warehouses', input, {
      idempotencyKey,
    })
  ).data
}

export async function adjustInventory(
  id: string,
  input: { variantId: string; warehouseId?: string; delta: number; reason: string },
  idempotencyKey: string = crypto.randomUUID(),
) {
  return (
    await apiClient.post<{ data: { variantId: string; warehouseId: string; delta: number } }>(
      business(id) + '/inventory/adjustments',
      input,
      { idempotencyKey },
    )
  ).data
}

export async function createVariant(
  id: string,
  productId: string,
  input: Pick<
    Parameters<typeof createProduct>[1],
    'sku' | 'price' | 'label' | 'stock' | 'reorder' | 'warehouseId'
  >,
  idempotencyKey: string,
) {
  return apiClient.post(
    business(id) + '/products/' + encodeURIComponent(productId) + '/variants',
    input,
    { idempotencyKey },
  )
}

export async function updateVariant(
  id: string,
  row: ProductRow,
  input: {
    sku: string
    price: string
    reorder?: number
    locationAlerts?: Record<string, number | null>
  },
  idempotencyKey: string,
) {
  return apiClient.patch(
    business(id) +
      '/products/' +
      encodeURIComponent(row.productId) +
      '/variants/' +
      encodeURIComponent(row.id),
    input,
    { idempotencyKey },
  )
}
export function createBatch(
  id: string,
  input: {
    name: string
    parentId?: string
    categoryId?: string
    warehouseId?: string
    reorder: number
    locationAlerts?: Record<string, number>
    variants: {
      sku: string
      price: string
      stock: number
      options: NonNullable<ProductRow['options']>
    }[]
  },
  idempotencyKey: string,
) {
  return apiClient.post(business(id) + '/products/batch', input, { idempotencyKey })
}
