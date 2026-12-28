import { z } from 'zod'
import { apiClient } from '@/shared/api/client'

const configurationSchema = z.object({
  businessId: z.string(),
  enabled: z.boolean(),
  botUsername: z.string().nullable(),
  deepLink: z.string().nullable(),
  health: z.object({
    mode: z.enum(['webhook', 'polling']),
    state: z.enum([
      'unavailable',
      'verified',
      'failed',
      'webhook_conflict',
      'no_webhook',
      'delivery_error',
      'polling_starting',
      'polling_error',
    ]),
    pendingUpdates: z.number().int().nonnegative().nullable(),
  }),
  credentialsConfigured: z.boolean(),
  acceptsToken: z.boolean().default(false),
  polling: z.boolean().default(false),
  status: z.enum(['unavailable', 'configured_unverified', 'disabled']),
  providerVerified: z.literal(false),
  updatedAt: z.string().nullable(),
})

export type TelegramConfiguration = z.infer<typeof configurationSchema>

function parseConfiguration(value: unknown, businessId: string) {
  const configuration = configurationSchema.parse(value)
  if (configuration.businessId !== businessId)
    throw new Error('Telegram configuration scope did not match the request.')
  if (configuration.deepLink !== null) {
    const expected = `https://t.me/${configuration.botUsername}?start=shop_${businessId}`
    if (
      !configuration.botUsername?.match(/^[a-zA-Z0-9_]{5,32}$/) ||
      configuration.deepLink !== expected
    )
      throw new Error('Telegram shop link did not match the request.')
  }
  return configuration
}

export async function getTelegramConfiguration(businessId: string, signal?: AbortSignal) {
  const response = await apiClient.get<{ data: unknown }>(
    `/businesses/${encodeURIComponent(businessId)}/sales-assistant/configuration`,
    { signal },
  )
  if (response.data === null) return null
  return parseConfiguration(response.data, businessId)
}

export async function updateTelegramConfiguration(businessId: string, enabled: boolean) {
  const response = await apiClient.patch<{ data: unknown }>(
    `/businesses/${encodeURIComponent(businessId)}/sales-assistant/configuration`,
    { enabled },
  )
  return parseConfiguration(response.data, businessId)
}

const checkSchema = z.object({
  state: z.enum([
    'verified',
    'failed',
    'no_webhook',
    'webhook_conflict',
    'delivery_error',
    'polling_starting',
    'polling_error',
  ]),
  pendingUpdates: z.number().int().nonnegative().optional(),
  username: z
    .string()
    .regex(/^[a-zA-Z0-9_]{5,32}$/)
    .optional(),
})
export type BotCheck = z.infer<typeof checkSchema>
export async function checkTelegramBot(shop: string) {
  const response = await apiClient.post<{ data: unknown }>(
    '/businesses/' + encodeURIComponent(shop) + '/sales-assistant/configuration/check',
    {},
  )
  return checkSchema.parse(response.data)
}
