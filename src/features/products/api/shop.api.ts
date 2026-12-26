import { apiClient } from '@/shared/api/client'
import { command } from '@/shared/api/command'
import { isDemoWorkspace } from '@/shared/constants/app.constants'
import type { Change, Profile, Buyer, Address, Review } from '../types/customer'
export type { Change, Profile, Buyer, Address, Review, PastOrder } from '../types/customer'
const directory = (shop: string) => '/businesses/' + encodeURIComponent(shop) + '/customers'
export async function profile(shop: string, id: string, page = 1) {
  if (isDemoWorkspace(shop)) return (await import('./customer-preview')).profile(id, page)
  return (
    await apiClient.get<{ data: Profile }>(
      directory(shop) + '/' + encodeURIComponent(id) + '?page=' + page,
    )
  ).data
}
export async function saveCustomer(
  shop: string,
  input: { name: string; phone?: string | null; addresses: Address[]; version?: number },
  id?: string,
) {
  if (isDemoWorkspace(shop)) return (await import('./customer-preview')).save(input, id)
  const path = directory(shop) + (id ? '/' + id : '')
  return command(
    shop,
    [path, input],
    async (idempotencyKey) => {
      const result = id
        ? await apiClient.patch<{ data: Buyer }>(path, input, { idempotencyKey })
        : await apiClient.post<{ data: Buyer }>(path, input, { idempotencyKey })
      return result.data
    },
    undefined,
    true,
  )
}
export async function previewCorrection(shop: string, id: string, change: Change) {
  if (isDemoWorkspace(shop)) return (await import('./customer-preview')).review(id, change)
  return (await apiClient.post<{ data: Review }>(directory(shop) + '/' + id + '/preview', change))
    .data
}
export async function applyCorrection(shop: string, id: string, input: Change, preview: string) {
  if (isDemoWorkspace(shop)) return (await import('./customer-preview')).apply(id, input, preview)
  const path = directory(shop) + '/' + id + '/correct'
  return command(
    shop,
    [path, input, preview],
    async (idempotencyKey) =>
      (
        await apiClient.post<{ data: { id: string } }>(
          path,
          { ...input, preview },
          { idempotencyKey },
        )
      ).data,
    undefined,
    true,
  )
}
