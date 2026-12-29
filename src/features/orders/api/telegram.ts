import { apiClient } from '@/shared/api/client'
import type { operations } from '@/shared/api/generated/schema'
type Inbox = operations['telegramInbox']['responses'][200]['content']['application/json']['data']
export type TelegramDraft = Inbox['drafts'][number]
export function telegramApi(shop: string) {
  const root = '/businesses/' + encodeURIComponent(shop) + '/telegram'
  return {
    image: async (id: string, image: string) =>
      (
        await apiClient.get<{ data: string }>(
          root + '/drafts/' + encodeURIComponent(id) + '/images/' + encodeURIComponent(image),
        )
      ).data,
    inbox: async () => (await apiClient.get<{ data: Inbox }>(root)).data,
    pair: async () =>
      (await apiClient.post<{ data: { code: string; expires: string } }>(root + '/pair', {})).data,
    disconnect: () => apiClient.delete(root + '/pair'),
    discard: (id: string) => apiClient.delete(root + '/drafts/' + encodeURIComponent(id)),
  }
}
