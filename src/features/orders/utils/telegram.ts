import type { Product } from '../api/manual'
const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[၀-၉]/g, (c) => String(c.charCodeAt(0) - 0x1040))
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim()
export function readTelegram(messages: string[], products: Product[]) {
  const cart: Record<string, number> = {}
  const unmatched: string[] = []
  const prices: string[] = []
  const names = new Set<string>(),
    phones = new Set<string>(),
    addresses = new Set<string>()
  const free: string[] = []
  const catalog = products.map((p) => ({ p, sku: normalize(p.sku), name: normalize(p.name) }))
  for (const original of messages.flatMap((m) => m.split(/\r?\n/))) {
    let line = original.trim().replace(/[၀-၉]/g, (c) => String(c.charCodeAt(0) - 0x1040))
    if (!line) continue
    const phone = line.match(/(?:\+?959|00959|09)(?:[ ()-]*\d){7,9}(?!\d)/g)
    for (const value of phone ?? []) {
      phones.add(value.replace(/[ ()-]/g, '').replace(/^(?:\+?959|00959)/, '09'))
      line = line.replace(value, '')
    }
    line = line
      .replace(/^(?:phone(?: number)?|ဖုန်း(?:နံပါတ်)?)\s*[:：-]?/i, '')
      .replace(/^[\s,၊]+|[\s,၊]+$/g, '')
    if (!line) continue
    const name = /^(?:customer name|name|အမည်|နာမည်)\s*[:：-]\s*(.+)/i.exec(line)
    const address = /^(?:delivery address|address|လိပ်စာ|ပို့ဆောင်ရန်လိပ်စာ)\s*[:：-]\s*(.+)/i.exec(line)
    if (name) {
      names.add(name[1])
      continue
    }
    if (address) {
      addresses.add(address[1])
      continue
    }
    const qty =
      /(?:qty|quantity|အရေအတွက်|[×x*])\s*[:=]?\s*(\d+)|(?:^|\s)(\d+)\s*(?:pcs?|pieces?|ခု|ထည်|လုံး)/i.exec(
        line,
      )
    const price = /(?:price|ဈေး|စျေး|@)\s*[:=]?\s*([\d,]+)|([\d,]+)\s*(?:mmk|ks|ကျပ်)/i.exec(line)
    const label =
      ' ' +
      normalize(
        line
          .replace(qty?.[0] ?? '', ' ')
          .replace(price?.[0] ?? '', ' ')
          .replace(/\bsize\b/gi, ' '),
      ) +
      ' '
    const skus = catalog.filter(({ sku }) => sku && label.includes(' ' + sku + ' '))
    const found = skus.length
      ? skus
      : catalog.filter(({ name }) => name && label.includes(' ' + name + ' '))
    if (!found.length && !qty && !price && !/sku\s*[:=]/i.test(line)) {
      if (/street|road|township|လမ်း|မြို့နယ်|ရန်ကုန်|မန္တလေး/i.test(line)) addresses.add(line)
      else free.push(line)
      continue
    }
    const count = Number(qty?.[1] ?? qty?.[2] ?? 1)
    if (found.length !== 1 || count < 1 || count > 100000) {
      unmatched.push(original)
      continue
    }
    const product = found[0].p
    cart[product.id] = (cart[product.id] ?? 0) + count
    if (!qty) unmatched.push(original)
    if (price && Number((price[1] ?? price[2]).replaceAll(',', '')) !== Number(product.price))
      prices.push(original)
  }
  if (!names.size && free.length === 1 && phones.size === 1 && addresses.size === 1)
    names.add(free.pop()!)
  unmatched.push(...free)
  const single = (items: Set<string>) => (items.size === 1 ? [...items][0] : '')
  return {
    name: single(names),
    phone: single(phones),
    address: single(addresses),
    cart,
    unmatched,
    prices,
  }
}
