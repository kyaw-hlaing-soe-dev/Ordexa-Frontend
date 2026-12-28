import { getYangonDateKey } from '@/shared/lib/date'
import type { Inventory, Lot, Product, Pick, Purchase, Supplier } from '../types/inventory.types'

export function today() {
  return getYangonDateKey(new Date())
}

export function balances(data: Inventory, sku: string, location: string, date: string) {
  const committed = new Map<number, number>()
  for (const sale of data.sales) {
    if (sale.status === 'reserved' || sale.status === 'packed') {
      for (const pick of sale.picks)
        committed.set(pick.lot, (committed.get(pick.lot) ?? 0) + pick.units)
    }
  }
  const lots = data.lots.flatMap((lot, id) => {
    if (lot.sku !== sku || (location && lot.location !== location)) return []
    const held = committed.get(id) ?? 0
    const expired = Boolean(lot.expiry && lot.expiry < date)
    return [{ ...lot, id, held, expired, free: expired ? 0 : lot.units - held }]
  })
  return {
    lots,
    hand: lots.reduce((n, l) => n + l.units, 0),
    held: lots.reduce((n, l) => n + l.held, 0),
    free: lots.reduce((n, l) => n + l.free, 0),
    // The product screen intentionally shows the physical quantity only. Order
    // reservations remain an implementation detail of the demo transition flow.
    inStock: lots.reduce((n, l) => n + l.units, 0),
  }
}

function check(valid: unknown, key = 'invalid'): asserts valid {
  if (!valid) throw new Error(key)
}
function quantity(n: number) {
  check(Number.isSafeInteger(n) && n > 0 && n <= 1_000_000_000)
}
export function addProduct(data: Inventory, p: Product) {
  check(!data.products.some((item) => item.sku === p.sku), 'duplicate')
  quantity(p.pack)
  data.products.push(p)
}

export function createProductSku(data: Inventory, name: string, color: string, size: string) {
  const base = [name, color, size]
    .filter(Boolean)
    .join('-')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .toUpperCase()
    .slice(0, 18)
  const prefix = base || 'PRODUCT'
  let sku = prefix
  let suffix = 1
  while (data.products.some((product) => product.sku === sku)) {
    sku = `${prefix}-${suffix}`
    suffix += 1
  }
  return sku
}

export function editProduct(
  data: Inventory,
  sku: string,
  values: { name: string; category: string; color: string; size: string },
) {
  const product = data.products.find((item) => item.sku === sku)
  check(product, 'missing')
  product.name = values.name
  product.category = values.category
  product.color = values.color
  product.size = values.size
}
export function addSupplier(data: Inventory, s: Supplier) {
  check(
    !data.suppliers.some((item) => item.name.toLowerCase() === s.name.toLowerCase()),
    'duplicate',
  )
  data.suppliers.push(s)
}
export function order(data: Inventory, po: Omit<Purchase, 'received' | 'cancelled'>) {
  quantity(po.units)
  const supplier = data.suppliers.find((s) => s.name === po.supplier)
  check(
    supplier && data.locations.includes(po.location) && data.products.some((p) => p.sku === po.sku),
  )
  check(po.units >= supplier.moq, 'minimum')
  data.purchases.push({ ...po, received: 0, cancelled: false })
}

export function receive(data: Inventory, id: number, lot: Omit<Lot, 'sku' | 'location'>) {
  const po = data.purchases[id]
  quantity(lot.units)
  check(po && !po.cancelled && po.received + lot.units <= po.units, 'excess')
  const serials = lot.serial.split(',').map((s) => s.trim().toUpperCase())
  if (lot.serial) {
    check(
      serials.length === lot.units &&
        serials.every(Boolean) &&
        new Set(serials).size === serials.length &&
        !data.lots.some((l) => serials.includes(l.serial)),
      'serialError',
    )
  }
  for (const serial of serials) {
    data.lots.push({
      ...lot,
      sku: po.sku,
      location: po.location,
      serial,
      units: serial ? 1 : lot.units,
    })
  }
  po.received += lot.units
}

export function reserve(
  data: Inventory,
  sku: string,
  location: string,
  units: number,
  date: string,
) {
  quantity(units)
  const product = data.products.find((p) => p.sku === sku)
  check(product && data.locations.includes(location))
  const { lots, free } = balances(data, sku, location, date)
  check(free >= units, 'shortage')
  // Stable sort preserves receipt order for equal expiry dates and undated lots.
  if (product.policy === 'FEFO')
    lots.sort((a, b) => (a.expiry || '9999-99-99').localeCompare(b.expiry || '9999-99-99', 'en'))
  const picks: Pick[] = []
  for (const lot of lots) {
    const take = Math.min(units, lot.free)
    if (take) picks.push({ lot: lot.id, units: take })
    units -= take
    if (!units) break
  }
  data.sales.push({ sku, location, picks, status: 'reserved' })
}

export function fulfill(
  data: Inventory,
  id: number,
  action: 'pack' | 'sell' | 'cancel',
  date: string,
) {
  const sale = data.sales[id]
  check(sale && (sale.status === 'reserved' || sale.status === 'packed'))
  if (action === 'cancel') {
    sale.status = 'cancelled'
    return
  }
  check(
    sale.picks.every(({ lot }) => !data.lots[lot].expiry || data.lots[lot].expiry >= date),
    'expired',
  )
  if (action === 'pack') {
    check(sale.status === 'reserved')
    sale.status = 'packed'
  } else {
    check(sale.status === 'packed')
    for (const { lot, units } of sale.picks) data.lots[lot].units -= units
    sale.status = 'sold'
  }
}

/**
 * Confirming an order is the stock boundary: deduct each picked quantity once.
 * The backend owns this rule for live businesses; these helpers keep the demo
 * transition deterministic and make cancellation idempotent.
 */
export function confirmOrder(data: Inventory, id: number, date: string) {
  const sale = data.sales[id]
  check(sale?.status === 'reserved', 'invalid')
  check(
    sale.picks.every(({ lot }) => !data.lots[lot].expiry || data.lots[lot].expiry >= date),
    'expired',
  )
  for (const { lot, units } of sale.picks) {
    check(data.lots[lot].units >= units, 'shortage')
  }
  for (const { lot, units } of sale.picks) data.lots[lot].units -= units
  sale.status = 'confirmed'
}

export function cancelOrder(data: Inventory, id: number) {
  const sale = data.sales[id]
  check(
    sale?.status === 'reserved' || sale?.status === 'packed' || sale?.status === 'confirmed',
    'invalid',
  )
  if (sale.status === 'confirmed') {
    for (const { lot, units } of sale.picks) data.lots[lot].units += units
  }
  sale.status = 'cancelled'
}

export function returnable(data: Inventory, sale: number, pick: Pick) {
  return (
    pick.units -
    data.returns
      .filter((r) => r.sale === sale && r.lot === pick.lot)
      .reduce((n, r) => n + r.units, 0)
  )
}
export function authorize(
  data: Inventory,
  sale: number,
  lot: number,
  units: number,
  reason: string,
) {
  quantity(units)
  const pick = data.sales[sale]?.picks.find((p) => p.lot === lot)
  check(
    pick && data.sales[sale].status === 'sold' && units <= returnable(data, sale, pick),
    'excess',
  )
  data.returns.push({ sale, lot, units, reason, status: 'pending' })
}
export function resolveReturn(data: Inventory, id: number, restock: boolean, date: string) {
  const r = data.returns[id]
  check(r?.status === 'pending')
  const lot = data.lots[r.lot]
  if (restock) {
    check(!lot.expiry || lot.expiry >= date, 'expired')
    lot.units += r.units
  }
  r.status = restock ? 'restocked' : 'writtenOff'
}
