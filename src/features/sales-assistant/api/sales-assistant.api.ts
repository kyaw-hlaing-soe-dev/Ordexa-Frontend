import { z } from 'zod'
import { apiClient } from '@/shared/api/client'

const configurationSchema = z.object({
  businessId: z.string(),
  enabled: z.boolean(),
  botUsername: z.string().nullable(),
  credentialsConfigured: z.boolean(),
  status: z.enum(['unavailable', 'configured_unverified', 'disabled']),
  providerVerified: z.literal(false),
  updatedAt: z.string().nullable(),
})

export type TelegramConfiguration = z.infer<typeof configurationSchema>

export async function getTelegramConfiguration(businessId: string, signal?: AbortSignal) {
  const response = await apiClient.get<{ data: unknown }>(
    `/businesses/${encodeURIComponent(businessId)}/sales-assistant/configuration`,
    { signal },
  )
  const configuration = configurationSchema.parse(response.data)
  if (configuration.businessId !== businessId)
    throw new Error('Telegram configuration scope did not match the request.')
  return configuration
}

export async function updateTelegramConfiguration(businessId: string, enabled: boolean) {
  const response = await apiClient.patch<{ data: unknown }>(
    `/businesses/${encodeURIComponent(businessId)}/sales-assistant/configuration`,
    { enabled },
  )
  const configuration = configurationSchema.parse(response.data)
  if (configuration.businessId !== businessId)
    throw new Error('Telegram configuration scope did not match the request.')
  return configuration
}
