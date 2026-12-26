import type { ProductRow } from '../api/products.api'
export type VariantDraft = {
  sku: string
  price: string
  stock: number
  options: { name: string; value: string }[]
}
export type CatalogCommand =
  | {
      action: 'create'
      name: string
      categoryId?: string
      parent?: ProductRow
      warehouseId?: string
      reorder: number
      variants: VariantDraft[]
      locationAlerts?: Record<string, number>
    }
  | {
      action: 'edit'
      row: ProductRow
      sku: string
      price: string
      reorder?: number
      locationAlerts?: Record<string, number | null>
    }
  | { action: 'product'; row: ProductRow; name?: string; categoryId?: string | null }
  | { action: 'stock'; row: ProductRow; warehouseId: string; delta: number; reason: string }
  | { action: 'category'; name: string }
  | { action: 'warehouse'; name: string; code: string }
export type Panel =
  | { action: 'details' | 'edit' | 'stock' | 'product'; row: ProductRow }
  | { action: 'create'; row?: ProductRow }
  | { action: 'category' | 'warehouse'; row?: never }
export function stockStatus(row: ProductRow) {
  return row.remaining === 0 ? 'out' : row.remaining <= row.reorder ? 'low' : 'healthy'
}
export const optionLabel = (options: VariantDraft['options']) =>
  options.map((o) => o.name + ' ' + o.value).join(' · ')
