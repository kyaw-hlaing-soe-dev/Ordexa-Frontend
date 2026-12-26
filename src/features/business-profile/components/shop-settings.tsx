import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { businessKeys } from '../api/business.keys'
import {
  listShopSettingsWarehouses,
  loadShopSettings,
  saveShopSettings,
  type ShopSettings,
} from '../api/shop-settings'

const methods = [
  'KPay',
  'WavePay',
  'CB Pay',
  'AYA Pay',
  'Cash on Delivery',
  'Bank Transfer',
] as const

export function ShopSettings({ businessId, canEdit }: { businessId: string; canEdit: boolean }) {
  const { t } = useTranslation('business')
  const client = useQueryClient()
  const query = useQuery({
    queryKey: businessKeys.settings(businessId),
    queryFn: () => loadShopSettings(businessId),
    staleTime: 30_000,
  })
  const warehouses = useQuery({
    queryKey: [...businessKeys.settings(businessId), 'warehouses'],
    queryFn: () => listShopSettingsWarehouses(businessId),
    staleTime: 30_000,
  })
  const [localDraft, setLocalDraft] = useState<ShopSettings | null>(null)
  const draft = localDraft ?? query.data ?? null
  const mutation = useMutation({
    mutationFn: (value: ShopSettings) => saveShopSettings(businessId, value),
    onSuccess: (value) => {
      client.setQueryData(businessKeys.settings(businessId), value)
      setLocalDraft({ ...value, paymentMethods: [...value.paymentMethods] })
    },
  })
  if (query.isPending || warehouses.isPending) return <LoadingState label={t('settingsLoading')} />
  if (query.isError || warehouses.isError || !draft)
    return (
      <ErrorState
        title={t('settingsError')}
        description={t('settingsError')}
        retryLabel={t('retry')}
        onRetry={() => void Promise.all([query.refetch(), warehouses.refetch()])}
      />
    )
  const toggleMethod = (method: (typeof methods)[number]) => {
    const paymentMethods = draft.paymentMethods.includes(method)
      ? draft.paymentMethods.filter((item) => item !== method)
      : [...draft.paymentMethods, method]
    if (paymentMethods.length) setLocalDraft({ ...draft, paymentMethods })
  }
  return (
    <section className="space-y-panel rounded-ds-lg border border-border-card bg-surface p-panel md:p-6">
      <h2 className="type-card">{t('shopOperations')}</h2>
      <fieldset disabled={!canEdit || mutation.isPending} className="space-y-panel">
        <legend className="font-semibold">{t('paymentMethods')}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {methods.map((method) => (
            <label
              key={method}
              className="flex min-h-control items-center gap-3 rounded-ds-md border border-border-card px-3"
            >
              <input
                type="checkbox"
                checked={draft.paymentMethods.includes(method)}
                onChange={() => toggleMethod(method)}
              />
              {method === 'KPay'
                ? 'KBZPay'
                : method === 'Bank Transfer'
                  ? t('bankTransfer')
                  : method}
            </label>
          ))}
        </div>
        <label className="flex min-h-control items-center gap-3">
          <input
            type="checkbox"
            checked={draft.deliveryEnabled}
            onChange={(event) => setLocalDraft({ ...draft, deliveryEnabled: event.target.checked })}
          />
          {t('deliveryEnabled')}
        </label>
        <label className="block space-y-1">
          <span>{t('defaultDeliveryFee')} (MMK)</span>
          <input
            className="min-h-control w-full rounded-ds-md border border-border-control bg-surface px-3"
            type="number"
            min="0"
            step="1"
            value={draft.defaultDeliveryFee}
            onChange={(event) =>
              setLocalDraft({ ...draft, defaultDeliveryFee: Number(event.target.value) })
            }
          />
        </label>
        <label className="block space-y-1">
          <span>{t('defaultWarehouse')}</span>
          <select
            className="min-h-control w-full rounded-ds-md border border-border-control bg-surface px-3"
            value={draft.defaultWarehouseId ?? ''}
            onChange={(event) =>
              setLocalDraft({ ...draft, defaultWarehouseId: event.target.value || null })
            }
          >
            <option value="">{t('automaticWarehouse')}</option>
            {warehouses.data.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
                {warehouse.isDefault ? ` · ${t('currentDefault')}` : ''}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span>{t('orderPrefix')}</span>
          <input
            className="min-h-control w-full rounded-ds-md border border-border-control bg-surface px-3 uppercase"
            maxLength={8}
            value={draft.orderPrefix}
            onChange={(event) =>
              setLocalDraft({
                ...draft,
                orderPrefix: event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
              })
            }
          />
        </label>
      </fieldset>
      {mutation.isError && (
        <p role="alert" className="text-danger">
          {t('settingsSaveError')}
        </p>
      )}
      {mutation.isSuccess && (
        <p role="status" className="text-success">
          {t('settingsSaved')}
        </p>
      )}
      {canEdit && (
        <div className="flex justify-end">
          <Button disabled={mutation.isPending} onClick={() => void mutation.mutateAsync(draft)}>
            {t(mutation.isPending ? 'saving' : 'save')}
          </Button>
        </div>
      )}
      <p className="type-secondary">{t('fixedCurrencyTimezone')}</p>
    </section>
  )
}
