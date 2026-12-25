import {
  createCustomer,
  deleteCustomer,
  downloadCustomerExport,
  listCustomers,
  updateCustomer,
} from './customers.api'
import { adjustInventory, createProduct, listProducts, updateProduct } from './products.api'
export type { ProductRow } from './products.api'
export type { CustomerRow } from './customers.api'
export async function directory(id: string, kind: 'products' | 'customers', search = '', page = 1) {
  if (kind === 'products') return listProducts(id)
  return listCustomers(id, search, page)
}
export async function persist(
  id: string,
  kind: 'products' | 'customers',
  values: FormData,
  variant?: string,
  operation: 'stock' | 'edit' = 'stock',
) {
  const input = Object.fromEntries(values)
  if (variant && kind === 'products') {
    if (operation === 'edit')
      return updateProduct(id, variant, {
        name: String(input.name),
        category: String(input.category),
        color: String(input.color ?? ''),
        size: String(input.size ?? ''),
      })
    return adjustInventory(id, {
      variantId: variant,
      delta: Number(input.delta),
      reason: String(input.reason),
      warehouseId: input.warehouseId ? String(input.warehouseId) : undefined,
    })
  }
  if (variant && kind === 'customers')
    return updateCustomer(id, variant, {
      name: input.name ? String(input.name) : undefined,
      phone: input.phone === '' ? null : String(input.phone),
      address: input.address === '' ? null : String(input.address),
    })
  if (kind === 'products')
    return createProduct(id, {
      name: String(input.name),
      sku: [input.name, input.color, input.size]
        .filter(Boolean)
        .join('-')
        .replace(/[^a-z0-9]+/gi, '-')
        .toUpperCase()
        .slice(0, 30),
      price: '0',
      stock: 0,
      reorder: 5,
      category: input.category ? String(input.category) : undefined,
    })
  return createCustomer(id, {
    name: String(input.name),
    phone: input.phone ? String(input.phone) : undefined,
    address: input.address ? String(input.address) : undefined,
  })
}

export { deleteCustomer, downloadCustomerExport }
