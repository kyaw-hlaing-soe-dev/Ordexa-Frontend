import { apiClient } from '@/shared/api/client'
import { z } from 'zod'

export const shopSettingsSchema = z.object({
  paymentMethods: z
    .array(z.enum(['KPay', 'WavePay', 'CB Pay', 'AYA Pay', 'Cash on Delivery', 'Bank Transfer']))
    .min(1)
    .max(6),
  deliveryEnabled: z.boolean(),
  defaultDeliveryFee: z.number().int().min(0).max(1_000_000_000),
  defaultWarehouseId: z.string().uuid().nullable(),
  orderPrefix: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{1,8}$/),
})
export type ShopSettings = z.infer<typeof shopSettingsSchema>
export type ShopSettingsWarehouse = { id: string; name: string; isDefault: boolean }

export async function loadShopSettings(businessId: string) {
  return shopSettingsSchema.parse(
    (await apiClient.get<{ data: unknown }>(`/businesses/${businessId}/profile/settings`)).data,
  )
}

export async function saveShopSettings(businessId: string, settings: ShopSettings) {
  return shopSettingsSchema.parse(
    (
      await apiClient.patch<{ data: unknown }>(
        `/businesses/${businessId}/profile/settings`,
        settings,
      )
    ).data,
  )
}

export async function listShopSettingsWarehouses(businessId: string) {
  return (
    await apiClient.get<{ data: ShopSettingsWarehouse[] }>(`/businesses/${businessId}/warehouses`)
  ).data
}
