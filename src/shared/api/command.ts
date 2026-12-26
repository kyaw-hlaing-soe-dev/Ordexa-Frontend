import { apiClient } from './client'
import { isApiError } from './api-error'
let actor = ''
export function setCommandActor(account: string) {
  actor = account
}

// Only a fingerprint and random command ID survive refresh. Never persist the body.
export async function command<T>(
  shop: string,
  body: unknown,
  send: (key: string) => Promise<T>,
  recover?: (id: string) => Promise<T>,
  replay = false,
): Promise<T | undefined> {
  const account = actor
  const bytes = new TextEncoder().encode(JSON.stringify([account, shop, body]))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  if (account !== actor) throw Error('Session changed')
  const slot =
    'ordexa.intent.' +
    Array.from(new Uint8Array(digest), (x) => x.toString(16).padStart(2, '0')).join('')
  const previous = sessionStorage.getItem(slot)
  const key = previous ?? crypto.randomUUID()
  if (previous && !replay) {
    const { data } = await apiClient.post<{ data: { committed: boolean; orderId?: string } }>(
      '/businesses/' + encodeURIComponent(shop) + '/inventory/receipt',
      undefined,
      { idempotencyKey: key },
    )
    if (account !== actor) throw Error('Session changed')
    if (data.committed && (!recover || data.orderId)) {
      const value = recover && data.orderId ? await recover(data.orderId) : undefined
      sessionStorage.removeItem(slot)
      return value
    }
  }
  sessionStorage.setItem(slot, key)
  try {
    const result = await send(key)
    sessionStorage.removeItem(slot)
    return result
  } catch (e) {
    if (isApiError(e) && [400, 403, 404, 409, 422].includes(e.status))
      sessionStorage.removeItem(slot)
    throw e
  }
}
