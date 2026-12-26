import type { ProductRow, Warehouse, ProductCategory } from './products.api'
import { type CatalogCommand } from '../types/catalog'
import { sample } from '../utils/sample'
import { balances, today } from '../utils/demo-inventory'

function seed() {
  const data = sample()
  const warehouses: Warehouse[] = data.locations.map((name, i) => ({
    id: name,
    name,
    code: name,
    isDefault: !i,
  }))
  const categories: ProductCategory[] = [...new Set(data.products.map((p) => p.category))].map(
    (name) => ({ id: name, name, createdAt: '' }),
  )
  const rows: ProductRow[] = data.products.map((p, i) => ({
    id: p.sku,
    productId: p.name,
    name: p.name,
    sku: p.sku,
    category: p.category,
    price: String([15000, 16000, 9900, 7500, 4500, 18500][i]),
    remaining: balances(data, p.sku, '', today()).inStock,
    reorder: p.reorder,
    options: [
      { name: 'Color', value: p.color },
      { name: 'Size', value: p.size },
    ].filter((o) => o.value),
    warehouses: warehouses.map((w) => ({
      ...w,
      available: balances(data, p.sku, w.id, today()).inStock,
      reorder: p.reorder,
    })),
  }))
  const history: {
    variantId: string
    delta: number
    reason: string
    warehouseName: string
    createdAt: string
    id: string
  }[] = []
  return { rows, warehouses, categories, history }
}
// Only the public demo reads this in-memory catalog.
let preview = seed()
export const readPreview = () => preview
export function savePreview(cmd: CatalogCommand) {
  const draft = structuredClone(preview)
  const { rows, categories, warehouses } = draft
  const id = crypto.randomUUID()
  switch (cmd.action) {
    case 'warehouse': {
      if (warehouses.some((w) => w.code.toLowerCase() === cmd.code.toLowerCase()))
        throw Error('duplicate')
      const w = { id, code: cmd.code, name: cmd.name, isDefault: false }
      warehouses.push(w)
      for (const row of rows) row.warehouses.push({ ...w, available: 0, reorder: 0 })
      break
    }
    case 'category':
      if (categories.some((c) => c.name.toLowerCase() === cmd.name.toLowerCase()))
        throw Error('duplicate')
      categories.push({ id, name: cmd.name, createdAt: '' })
      break
    case 'create': {
      const category =
        cmd.parent?.category ?? categories.find((c) => c.id === cmd.categoryId)?.name ?? null
      const added = cmd.variants.map((v) => ({
        id: crypto.randomUUID(),
        productId: cmd.parent?.productId ?? id,
        name: cmd.name,
        sku: v.sku,
        category,
        price: v.price,
        remaining: v.stock,
        reorder: cmd.reorder,
        options: v.options,
        warehouses: warehouses.map((w) => ({
          ...w,
          available: (cmd.warehouseId ? w.id === cmd.warehouseId : w.isDefault) ? v.stock : 0,
          reorder: 0,
          alertAt: cmd.locationAlerts?.[w.id],
        })),
      }))
      rows.unshift(...added)
      for (const row of added)
        for (const w of row.warehouses)
          if (w.available)
            draft.history.unshift({
              variantId: row.id,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
              warehouseName: w.name,
              reason: '',
              delta: w.available,
            })
      break
    }
    case 'product':
      for (const r of rows.filter((r) => r.productId === cmd.row.productId)) {
        if (cmd.name) r.name = cmd.name
        if (cmd.categoryId !== undefined)
          r.category = categories.find((c) => c.id === cmd.categoryId)?.name ?? null
      }
      break
    case 'edit':
    case 'stock': {
      const row = rows.find((r) => r.id === cmd.row.id)
      if (!row) throw Error('invalid')
      if (cmd.action === 'edit') {
        row.sku = cmd.sku
        row.price = cmd.price
        row.reorder = cmd.reorder ?? row.reorder
        if (cmd.locationAlerts)
          for (const w of row.warehouses) w.alertAt = cmd.locationAlerts[w.id] ?? undefined
      } else {
        const w = row.warehouses.find((w) => w.id === cmd.warehouseId)
        if (!w || w.available + cmd.delta < 0) throw Error('shortage')
        w.available += cmd.delta
        row.remaining += cmd.delta
        draft.history.unshift({
          variantId: row.id,
          id,
          createdAt: new Date().toISOString(),
          warehouseName: w.name,
          reason: cmd.reason,
          delta: cmd.delta,
        })
      }
    }
  }
  if (new Set(rows.map((r) => r.sku.toLowerCase())).size !== rows.length) throw Error('duplicate')
  preview = draft
}
