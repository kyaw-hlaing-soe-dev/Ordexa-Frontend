import { useBlocker, useBeforeUnload } from 'react-router'
import { ConfirmDialog } from '@/shared/components/feedback/confirm-dialog'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CreditCard, Globe, Hash, Truck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingSkeleton } from '@/shared/components/feedback/loading-skeleton'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { cn } from '@/shared/lib/utils'
import { businessKeys } from '../api/business.keys'
import {
  listShopSettingsWarehouses,
  loadShopSettings,
  saveShopSettings,
  type ShopSettings as ShopSettingsValue,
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
  const [localDraft, setLocalDraft] = useState<ShopSettingsValue | null>(null)
  const [savedNotice, setSavedNotice] = useState(false)
  const draft = localDraft ?? query.data ?? null

  const mutation = useMutation({
    mutationFn: (value: ShopSettingsValue) => saveShopSettings(businessId, value),
    onSuccess: (value) => {
      client.setQueryData(businessKeys.settings(businessId), value)
      setLocalDraft(null)
      setSavedNotice(true)
    },
  })

  const isDirty = localDraft !== null && JSON.stringify(localDraft) !== JSON.stringify(query.data)
  const blocker = useBlocker(isDirty)
  useBeforeUnload((event) => {
    if (isDirty) event.preventDefault()
  })
  if (query.isPending || warehouses.isPending) return <LoadingSkeleton rows={5} />
  if (query.isError || warehouses.isError || !draft)
    return (
      <ErrorState
        title={t('settingsError')}
        description={t('settingsError')}
        retryLabel={t('retry')}
        onRetry={() => void Promise.all([query.refetch(), warehouses.refetch()])}
      />
    )

  const updateDraft = (next: ShopSettingsValue) => {
    setSavedNotice(false)
    setLocalDraft(next)
  }

  const toggleMethod = (method: (typeof methods)[number]) => {
    const paymentMethods = draft.paymentMethods.includes(method)
      ? draft.paymentMethods.filter((item) => item !== method)
      : [...draft.paymentMethods, method]
    if (paymentMethods.length) updateDraft({ ...draft, paymentMethods })
  }

  const invalidFee =
    !Number.isSafeInteger(draft.defaultDeliveryFee) ||
    draft.defaultDeliveryFee < 0 ||
    draft.defaultDeliveryFee > 1_000_000_000
  const invalidPrefix = !draft.orderPrefix
  const prefixPreview = `${draft.orderPrefix || 'ORD'}-${new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Yangon' }).format(new Date())}-0001`

  return (
    <div className="space-y-5">
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open && blocker.state === 'blocked') blocker.reset()
        }}
        title={t('discard')}
        confirmLabel={t('leave')}
        cancelLabel={t('stay')}
        destructive
        loading={mutation.isPending}
        onConfirm={() => {
          if (blocker.state === 'blocked') blocker.proceed()
        }}
      />
      {savedNotice && (
        <ToastBanner
          kind="success"
          message={t('settingsSaved')}
          onDismiss={() => setSavedNotice(false)}
        />
      )}
      {mutation.isError && <ToastBanner kind="error" message={t('settingsSaveError')} />}

      <fieldset
        disabled={!canEdit || mutation.isPending}
        className="grid min-w-0 gap-4 border-0 p-0 xl:grid-cols-2"
      >
        <WorkspaceCard
          className="xl:col-span-full"
          contentClassName="@container space-y-4 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center gap-2 border-b border-border-card pb-3">
            <CreditCard size={17} className="text-[var(--color-suite)]" aria-hidden />
            <h2 className="text-base font-semibold text-text-primary">{t('paymentMethods')}</h2>
            <span className="w-full text-sm text-text-secondary sm:ml-auto sm:w-auto">
              {t('keepMethod')}
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {methods.map((method) => {
              const checked = draft.paymentMethods.includes(method)
              return (
                <label
                  key={method}
                  className={cn(
                    'flex min-h-12 cursor-pointer items-center gap-3 rounded-ds-md border px-3.5 py-2.5 text-sm font-medium transition-colors',
                    checked
                      ? 'border-[var(--color-suite)] bg-brand-soft text-text-primary'
                      : 'border-border-card bg-surface text-text-body hover:bg-surface-shell',
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={checked && draft.paymentMethods.length === 1}
                    onChange={() => toggleMethod(method)}
                    className="size-4 shrink-0 accent-[var(--color-suite)]"
                  />
                  <span>
                    {method === 'KPay'
                      ? 'KBZPay'
                      : method === 'Bank Transfer'
                        ? t('bankTransfer')
                        : method}
                  </span>
                </label>
              )
            })}
          </div>
        </WorkspaceCard>

        {/* Delivery & fees */}
        <WorkspaceCard contentClassName="@container space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 border-b border-border-card pb-3">
            <Truck size={17} className="text-[var(--color-suite)]" aria-hidden />
            <h2 className="text-base font-semibold text-text-primary">{t('shopOperations')}</h2>
          </div>
          <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-ds-md border border-border-card bg-surface-shell/60 px-4 py-3 text-sm font-medium text-text-primary">
            <input
              type="checkbox"
              checked={draft.deliveryEnabled}
              onChange={(event) => updateDraft({ ...draft, deliveryEnabled: event.target.checked })}
              className="size-4 shrink-0 accent-[var(--color-suite)]"
            />
            <span>{t('deliveryEnabled')}</span>
          </label>
          <div className="grid gap-4 @md:grid-cols-2">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-label">{t('defaultDeliveryFee')} (MMK)</span>
              <Input
                type="number"
                min="0"
                max="1000000000"
                aria-invalid={invalidFee}
                aria-describedby={invalidFee ? 'fee-error' : undefined}
                step="1"
                value={draft.defaultDeliveryFee}
                onChange={(event) =>
                  updateDraft({ ...draft, defaultDeliveryFee: Number(event.target.value) })
                }
              />
              {invalidFee && (
                <span id="fee-error" role="alert" className="block text-danger">
                  {t('feeError')}
                </span>
              )}
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-label">{t('defaultWarehouse')}</span>
              <select
                className="field-control"
                value={draft.defaultWarehouseId ?? ''}
                onChange={(event) =>
                  updateDraft({ ...draft, defaultWarehouseId: event.target.value || null })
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
          </div>
        </WorkspaceCard>

        {/* Order number & regional defaults */}
        <WorkspaceCard contentClassName="@container space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 border-b border-border-card pb-3">
            <Hash size={17} className="text-[var(--color-suite)]" aria-hidden />
            <h2 className="text-base font-semibold text-text-primary">{t('orderPrefix')}</h2>
          </div>
          <div className="grid gap-4 @md:grid-cols-2 @md:items-end">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-label">{t('orderPrefix')}</span>
              <Input
                className="uppercase"
                maxLength={8}
                required
                aria-invalid={invalidPrefix}
                aria-describedby={invalidPrefix ? 'prefix-error' : undefined}
                value={draft.orderPrefix}
                onChange={(event) =>
                  updateDraft({
                    ...draft,
                    orderPrefix: event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
                  })
                }
              />
              {invalidPrefix && (
                <span id="prefix-error" role="alert" className="block text-danger">
                  {t('prefixError')}
                </span>
              )}
            </label>
            <div className="flex min-h-control items-center gap-2 rounded-ds-md border border-border-card bg-surface-shell px-3.5 text-sm text-text-secondary">
              <span className="font-mono font-semibold text-text-primary">{prefixPreview}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-ds-md border border-border-card bg-surface-shell/60 px-3.5 py-2.5 text-xs text-text-secondary">
            <Globe size={14} className="shrink-0 text-[var(--color-suite)]" aria-hidden />
            <span>{t('fixedCurrencyTimezone')}</span>
          </div>
        </WorkspaceCard>
      </fieldset>

      {canEdit && (
        <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 bg-surface-shell py-3">
          {isDirty && (
            <Button
              type="button"
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => setLocalDraft(null)}
            >
              {t('cancel')}
            </Button>
          )}
          <Button
            disabled={!isDirty || invalidFee || invalidPrefix || mutation.isPending}
            onClick={() => mutation.mutate(draft)}
          >
            {t(mutation.isPending ? 'saving' : 'save')}
          </Button>
        </div>
      )}
    </div>
  )
}
