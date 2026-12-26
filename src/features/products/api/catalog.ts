import {
  adjustInventory,
  createProduct,
  createVariant,
  updateProduct,
  updateVariant,
  createProductCategory,
  createWarehouse,
} from './products.api'
import { optionLabel, type CatalogCommand } from '../types/catalog'

export async function saveCatalog(id: string, cmd: CatalogCommand, key: string) {
  switch (cmd.action) {
    case 'category':
      return createProductCategory(id, cmd.name, key)
    case 'warehouse':
      return createWarehouse(id, { code: cmd.code, name: cmd.name }, key)
    case 'edit':
      return updateVariant(id, cmd.row, { sku: cmd.sku, price: cmd.price }, key)
    case 'product':
      return updateProduct(
        id,
        cmd.row.productId,
        { name: cmd.name, categoryId: cmd.categoryId },
        key,
      )
    case 'stock':
      return adjustInventory(
        id,
        {
          variantId: cmd.row.id,
          warehouseId: cmd.warehouseId,
          delta: cmd.delta,
          reason: cmd.reason,
        },
        key,
      )
    case 'create': {
      // The current endpoint commits one variant. Never emulate an atomic save with a loop.
      if (cmd.variants.length !== 1) throw Error('invalid')
      const v = cmd.variants[0]
      const input = {
        sku: v.sku,
        price: v.price,
        label: optionLabel(v.options) || undefined,
        stock: v.stock,
        reorder: cmd.reorder,
        warehouseId: cmd.warehouseId,
      }
      if (cmd.parent) return createVariant(id, cmd.parent.productId, input, key)
      return createProduct(id, { ...input, name: cmd.name, categoryId: cmd.categoryId }, key)
    }
  }
}
