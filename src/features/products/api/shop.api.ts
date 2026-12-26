import { apiClient } from '@/shared/api/client'
import { command } from '@/shared/api/command'
import type { operations } from '@/shared/api/generated/schema'
export type Change = operations['previewCorrection']['requestBody']['content']['application/json']
export type Profile =
  operations['getCustomer']['responses'][200]['content']['application/json']['data']
export type Buyer =
  operations['createCustomer']['responses'][201]['content']['application/json']['data']
export type PastOrder = Profile['history']['rows'][number]
export type Address = Buyer['addresses'][number]
export type Review =
  operations['previewCorrection']['responses'][201]['content']['application/json']['data']
const directory = (shop: string) => '/businesses/' + encodeURIComponent(shop) + '/customers'
export async function profile(shop: string, id: string, page = 1) {
  return (
    await apiClient.get<{ data: Profile }>(
      directory(shop) + '/' + encodeURIComponent(id) + '?page=' + page,
    )
  ).data
}
export function saveCustomer(
  shop: string,
  input: { name: string; phone?: string | null; addresses: Address[]; version?: number },
  id?: string,
) {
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
  return (await apiClient.post<{ data: Review }>(directory(shop) + '/' + id + '/preview', change))
    .data
}
export function applyCorrection(shop: string, id: string, input: Change, preview: string) {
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
