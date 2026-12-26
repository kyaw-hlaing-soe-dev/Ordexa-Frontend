import {
  adjustInventory,
  createBatch,
  updateProduct,
  updateVariant,
  createProductCategory,
  createWarehouse,
} from './products.api'
import { type CatalogCommand } from '../types/catalog'

export async function saveCatalog(id: string, cmd: CatalogCommand, key: string) {
  switch (cmd.action) {
    case 'category':
      return createProductCategory(id, cmd.name, key)
    case 'warehouse':
      return createWarehouse(id, { code: cmd.code, name: cmd.name }, key)
    case 'edit':
      return updateVariant(
        id,
        cmd.row,
        {
          sku: cmd.sku,
          price: cmd.price,
          reorder: cmd.reorder,
          locationAlerts: cmd.locationAlerts,
        },
        key,
      )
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
      return createBatch(
        id,
        {
          name: cmd.parent ? cmd.parent.sku : cmd.name,
          parentId: cmd.parent?.productId,
          categoryId: cmd.categoryId,
          warehouseId: cmd.warehouseId,
          reorder: cmd.reorder,
          locationAlerts: cmd.locationAlerts,
          variants: cmd.variants,
        },
        key,
      )
    }
  }
}
