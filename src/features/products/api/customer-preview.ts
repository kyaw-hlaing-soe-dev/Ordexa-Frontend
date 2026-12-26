import { listDemoOrders, type Order } from '@/features/orders'
import type { Buyer, Change, Profile, Review } from '../types/customer'

const customers = new Map<string, Buyer>()
const owners = new Map<string, string>()
const audits = new Map<string, Profile['audit']>()
function orders() {
  const rows = listDemoOrders('demo')
  // Each sample order starts independent. A shared phone never authorizes a merge.
  for (const o of rows) {
    if (owners.has(o.id)) continue
    const id = 'sample-' + o.id
    owners.set(o.id, id)
    customers.set(id, {
      id,
      name: o.customerName,
      phone: o.phone,
      address: o.deliveryAddress,
      addresses: o.deliveryAddress ? [{ label: 'Home', value: o.deliveryAddress }] : [],
      version: 1,
      createdAt: o.createdAt,
    })
  }
  return rows
}
function digits(text: string) {
  return text
    .replace(/[၀-၉]/g, (d) => String(d.charCodeAt(0) - 0x1040))
    .replace(/\D/g, '')
    .replace(/^959/, '09')
}
export function list(search: string, page: number, pageSize: number) {
  orders()
  const phone = digits(search)
  const matches = [...customers.values()].filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (phone && digits(c.phone ?? '').includes(phone)),
  )
  return {
    items: matches.slice((page - 1) * pageSize, page * pageSize),
    total: matches.length,
    page,
    pageSize,
  }
}
function buyer(id: string) {
  const c = customers.get(id)
  if (!c) throw new Error('Missing customer')
  return c
}
export function save(
  input: Pick<Buyer, 'name' | 'addresses'> & Partial<Pick<Buyer, 'phone' | 'version'>>,
  id?: string,
) {
  const old = id ? buyer(id) : undefined
  if (old?.version !== input.version || !input.name.trim()) throw new Error('Invalid edit')
  const c: Buyer = {
    ...input,
    id: id ?? crypto.randomUUID(),
    createdAt: old?.createdAt ?? new Date().toISOString(),
    phone: input.phone ?? null,
    address: input.addresses[0]?.value ?? null,
    version: (old?.version ?? 0) + 1,
  }
  customers.set(c.id, c)
  return c
}
function totals(rows: Order[]) {
  let gross = 0
  let digital = 0
  let unknown = 0
  for (const o of rows) {
    if (o.orderStatus === 'Delivered') gross += o.totalAmount
    // The demo has no collection ledger or refund amounts. Never infer payment from delivery.
    if (o.paymentStatus === 'Prepaid' && o.paymentScreenshot?.verificationStatus === 'Verified')
      digital += o.totalAmount
    else if (
      o.orderStatus === 'Delivered' ||
      o.paymentStatus === 'Refunded' ||
      (o.paymentStatus === 'Prepaid' && !o.paymentScreenshot)
    )
      unknown++
  }
  return {
    count: rows.length,
    unknown,
    net: String(gross),
    gross: String(gross),
    digital: String(digital),
    cod: '0',
    paid: String(digital),
    refunds: '0',
    deliveryRefunds: '0',
    due: '0',
  }
}
export function profile(id: string, page: number): Profile {
  const all = orders().filter((o) => owners.get(o.id) === id)
  const rows = all.slice((page - 1) * 20, page * 20).map((o) => ({
    id: o.id,
    number: o.orderNumber,
    version: 1,
    status: o.orderStatus === 'Pending' ? 'NEW' : o.orderStatus.toUpperCase(),
    createdAt: o.createdAt,
    amount: String(o.totalAmount),
    missing: false,
    name: o.customerName,
  }))
  return { ...buyer(id), history: { ...totals(all), rows }, audit: audits.get(id) ?? [] }
}
export function remove(id: string) {
  const c = profile(id, 1)
  if (c.history.count || c.audit.length) throw new Error('Profile has history')
  customers.delete(id)
  return { id }
}
export function review(id: string, c: Change): Review {
  const rows = orders()
  const moving = rows.filter((o) => owners.get(o.id) === id && (!c.orderId || o.id === c.orderId))
  if (
    !c.reason.trim() ||
    id === c.targetId ||
    buyer(id).version !== c.sourceVersion ||
    buyer(c.targetId).version !== c.targetVersion ||
    (c.orderId && !moving.length)
  )
    throw new Error('Review changes again')
  const combined = totals([...moving, ...rows.filter((o) => owners.get(o.id) === c.targetId)])
  const { count, net, paid } = totals(moving)
  return {
    preview: JSON.stringify([id, c, rows]),
    count,
    net,
    paid,
    combinedCount: combined.count,
    combinedNet: combined.net,
    combinedPaid: combined.paid,
  }
}
export function apply(id: string, c: Change, preview: string) {
  if (review(id, c).preview !== preview) throw new Error('Stale review')
  const target = buyer(c.targetId)
  const entry = {
    action: c.orderId ? 'customer.reassign' : 'customer.merge',
    reason: c.reason,
    createdAt: new Date().toISOString(),
    actorId: 'demo',
    actor: { user: { displayName: 'Demo' } },
  }
  if (c.orderId) {
    const source = buyer(id)
    customers.set(id, { ...source, version: source.version + 1 })
    customers.set(target.id, { ...target, version: target.version + 1 })
    audits.set(id, [entry, ...(audits.get(id) ?? [])])
  } else {
    save(
      {
        name: c.name ?? target.name,
        phone: c.phone,
        addresses: c.addresses ?? [],
        version: target.version,
      },
      target.id,
    )
    customers.delete(id)
  }
  audits.set(target.id, [
    entry,
    ...(audits.get(target.id) ?? []),
    ...(c.orderId ? [] : (audits.get(id) ?? [])),
  ])
  for (const [order, owner] of owners)
    if (owner === id && (!c.orderId || order === c.orderId)) owners.set(order, target.id)
  return { id: target.id }
}
export function csv() {
  orders()
  const rows = [
    ['Name', 'Phone', 'Address'],
    ...[...customers.values()].map((c) => [c.name, c.phone ?? '', c.address ?? '']),
  ]
  return new Blob(
    [
      '\uFEFF',
      rows
        .map((row) =>
          row
            .map((v) => '"' + (/^\s*[=+@-]/.test(v) ? "'" : '') + v.replaceAll('"', '""') + '"')
            .join(','),
        )
        .join('\r\n'),
    ],
    { type: 'text/csv;charset=utf-8' },
  )
}
