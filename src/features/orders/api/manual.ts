import type { operations } from '@/shared/api/generated/schema'
export type Contact =
  operations['lookupOrderContact']['responses'][200]['content']['application/json']['data']
import { apiClient } from '@/shared/api/client'
import { command } from '@/shared/api/command'
import type { Order } from '../types/order.types'
export type Product = { id: string; name: string; sku: string; price: string; remaining: number }
export type ManualShopSettings = {
  paymentMethods: string[]
  deliveryEnabled: boolean
  defaultDeliveryFee: number
  defaultWarehouseId: string | null
  orderPrefix: string
}
export type Quote = { discount: number; amount: number; fee: number; units: Record<string, number> }
export type Receipt = Order & {
  images?: { id: string }[]
  version: number
  legacy: boolean
  events: {
    id: string
    actor: string
    createdAt: string
    kind: string
    data: {
      reason?: string
      reference?: string
      amount?: number
      courier?: string
      tracking?: string
    }
  }[]
  workflow: {
    source?: string
    payment: string
    shipping?: string
    courier?: string
    courierKey?: string
    tracking?: string
    waiting?: boolean
    pending?: Quote
    refunded?: number
    units?: Record<string, number>
    excluded?: Record<string, number>
  }
}
export function manualApi(shop: string) {
  const root = '/businesses/' + shop
  const base = root + '/orders'
  async function get<T>(path: string) {
    return (await apiClient.get<{ data: T }>(path)).data
  }
  function write<T>(path: string, body: unknown) {
    return command(
      shop,
      [path, body],
      async (idempotencyKey) =>
        (await apiClient.post<{ data: T }>(base + path, body, { idempotencyKey })).data,
      undefined,
      true,
    )
  }
  return {
    orders: async (staff: boolean) =>
      (await get<Receipt[]>(base + (staff ? '/mine' : ''))).map((order) => ({
        ...order,
        source: order.workflow.source === 'TELEGRAM' ? ('Telegram Bot' as const) : order.source,
      })),
    products: () => get<Product[]>(root + '/products'),
    warehouses: () => get<{ id: string; name: string }[]>(root + '/warehouses'),
    settings: () => get<ManualShopSettings>(root + '/profile/settings'),
    contact: async (phone: string, customerId?: string) =>
      (await apiClient.post<{ data: Contact }>(base + '/contact', { phone, customerId })).data,
    image: (id: string, image: string) =>
      get<string>(base + '/' + encodeURIComponent(id) + '/images/' + encodeURIComponent(image)),
    evidence: (id: string, event: string) => get<string>(base + '/' + id + '/evidence/' + event),
    create: (body: unknown) => write<Receipt>('', body),
    act: (o: Receipt, action: string, fields: object) =>
      ['confirm', 'cancel', 'pack', 'deliver'].includes(action)
        ? write<Receipt>('/' + o.id + '/' + action, { version: o.version })
        : write<Quote | { version: number }>('/' + o.id + '/workflow', {
            action,
            version: o.version,
            ...fields,
          }),
  }
}
export async function compress(file: File) {
  if (file.size > 8000000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    throw Error()
  const img = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    for (const size of [1350, 1050, 850, 620]) {
      const scale = Math.min(1, size / Math.max(img.width, img.height))
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const encoded = canvas.toDataURL('image/jpeg', 0.78).split(',')[1]
      if (encoded && encoded.length <= 94000) return encoded
    }
    throw Error()
  } finally {
    img.close()
  }
}
