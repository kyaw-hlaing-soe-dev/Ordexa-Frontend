import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/shared/components/ui/input'
import { Button } from '@/shared/components/ui/button'
import type { ProductRow } from '../api/products.api'

import { Identity, Status } from './product-card'
import { MovementHistory } from './movement-history'
import { VariantEditor } from './variant-editor'

import {
  Field,
  WarehouseSelect,
  CategorySelect,
  FormFooter,
  type FormProps,
} from './catalog-fields'
function StockFields({ row }: { row: ProductRow }) {
  const { t } = useTranslation('products')
  const [warehouse, setWarehouse] = useState(
    (row.warehouses.find((w) => w.isDefault) ?? row.warehouses[0])?.id,
  )
  const [remove, setRemove] = useState(false)
  const [amount, setAmount] = useState('')
  const before = row.warehouses.find((w) => w.id === warehouse)?.available ?? 0
  const after = before + (remove ? -1 : 1) * Number(amount)
  return (
    <>
      <WarehouseSelect locations={row.warehouses} onChange={setWarehouse} />
      <div className="grid grid-cols-2 gap-1 rounded-ds-md border border-border-card bg-surface-shell p-1">
        {(['increase', 'decrease'] as const).map((key, i) => (
          <Button
            key={key}
            type="button"
            aria-pressed={remove === Boolean(i)}
            variant="ghost"
            className="aria-pressed:bg-surface aria-pressed:shadow-panel aria-pressed:text-text-primary aria-pressed:ring-1 aria-pressed:ring-[var(--color-suite)]"
            onClick={() => setRemove(Boolean(i))}
          >
            {t(key)}
          </Button>
        ))}
      </div>
      <input type="hidden" name="direction" value={remove ? -1 : 1} />
      <Field label={t('quantity')}>
        <Input
          name="quantity"
          type="number"
          inputMode="numeric"
          min={1}
          max={remove ? Math.min(before, 10000000) : 10000000}
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </Field>
      <p aria-live="polite" className="rounded-ds-md bg-surface-shell p-3 text-sm">
        {t('stockAfter')}{' '}
        <strong className="tabular-nums">
          {before} → {after}
        </strong>
        {after < 0 && <span className="block text-danger">{t('shortage')}</span>}
      </p>
      <Field label={t('reason')}>
        <Input
          name="reason"
          placeholder={t('reasonExample')}
          required
          maxLength={180}
          pattern=".*\S.*"
        />
      </Field>
    </>
  )
}

export function ProductForm(props: FormProps) {
  const { t } = useTranslation('products')
  const { panel, open, save, readOnly, categories } = props
  const { row } = panel
  if (panel.action === 'create') return <VariantEditor {...props} />
  if (panel.action === 'details')
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Identity row={panel.row} />
          <Status row={panel.row} />
        </div>
        <div className="grid grid-cols-2 gap-4 rounded-ds-lg bg-surface-shell p-4">
          {[
            [t('price'), Number(panel.row.price).toLocaleString('en-US') + ' MMK'],
            [t('inStock'), panel.row.remaining],
            [t('category'), panel.row.category || t('uncategorized')],
            [t('reorder'), panel.row.reorder],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="type-secondary">{label}</p>
              <strong className="wrap-anywhere">{value}</strong>
            </div>
          ))}
        </div>
        <div>
          <h3 className="font-semibold">{t('locations')}</h3>
          {panel.row.warehouses.map((w) => (
            <div className="flex justify-between gap-2 border-b border-border-card py-2" key={w.id}>
              <span className="wrap-anywhere">
                {w.name}
                {w.alertAt !== undefined && (
                  <span className="type-secondary">
                    {' '}
                    · {t('reorder')} {w.alertAt}
                  </span>
                )}
              </span>
              <strong>{w.available}</strong>
            </div>
          ))}
        </div>
        <MovementHistory businessId={props.businessId} variantId={panel.row.id} />
        {!readOnly && (
          <div className="grid gap-2 sm:grid-cols-2">
            {(['stock', 'edit', 'product', 'create'] as const).map((action, i) => (
              <Button
                key={action}
                variant={i ? 'outline' : 'default'}
                onClick={() => open({ action, row: panel.row })}
              >
                {t(['recordStock', 'editPrice', 'editProduct', 'addVariant'][i])}
              </Button>
            ))}
          </div>
        )}
      </>
    )
  return (
    <form
      className="grid min-w-0 gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        const values = new FormData(e.currentTarget)
        const get = (key: string) => String(values.get(key) ?? '').trim()
        const name = get('name')
        switch (panel.action) {
          case 'stock':
            save({
              action: 'stock',
              row: panel.row,
              warehouseId: get('warehouseId'),
              delta: Number(get('quantity')) * Number(get('direction')),
              reason: get('reason'),
            })
            break
          case 'category':
            save({ action: 'category', name })
            break
          case 'warehouse':
            save({ action: 'warehouse', name, code: get('code') })
            break
          case 'edit':
            save({
              action: 'edit',
              row: panel.row,
              sku: get('sku'),
              price: get('price'),
              reorder: Number(get('reorder')),
              locationAlerts: Object.fromEntries(
                panel.row.warehouses.map((w) => [
                  w.id,
                  get('alert' + w.id) === '' ? null : Number(get('alert' + w.id)),
                ]),
              ),
            })
            break
          case 'product':
            save({
              action: 'product',
              row: panel.row,
              name: name || undefined,
              categoryId: get('categoryId') || null,
            })
            break
        }
      }}
    >
      {row && <Identity row={row} />}
      {panel.action === 'stock' ? (
        <StockFields row={panel.row} />
      ) : panel.action === 'edit' ? (
        <>
          <Field label={t('sku')}>
            <Input
              name="sku"
              defaultValue={panel.row.sku}
              required
              maxLength={180}
              pattern=".*\S.*"
            />
          </Field>
          <Field label={t('mmk')}>
            <Input
              name="price"
              inputMode="numeric"
              defaultValue={panel.row.price}
              required
              pattern="[0-9]{1,12}"
            />
          </Field>
          <Field label={t('reorder')}>
            <Input
              name="reorder"
              type="number"
              min={0}
              max={10000000}
              required
              defaultValue={panel.row.reorder}
            />
          </Field>
          {panel.row.warehouses.length > 1 && (
            <details>
              <summary>{t('locationAlerts')}</summary>
              <p className="type-secondary">{t('alertsHint')}</p>
              {panel.row.warehouses.map((w) => (
                <Field key={w.id} label={w.name}>
                  <Input
                    name={'alert' + w.id}
                    type="number"
                    min={0}
                    max={10000000}
                    defaultValue={w.alertAt}
                    placeholder={t('off')}
                  />
                </Field>
              ))}
            </details>
          )}
        </>
      ) : (
        <>
          {panel.action === 'product' && <p className="type-secondary">{t('renameHint')}</p>}
          <Field
            label={t(
              panel.action === 'warehouse'
                ? 'warehouseId'
                : panel.action === 'category'
                  ? 'category'
                  : 'name',
            )}
          >
            <Input
              name="name"
              required={panel.action !== 'product'}
              maxLength={panel.action === 'warehouse' ? 120 : 180}
              pattern=".*\S.*"
              placeholder={panel.action === 'product' ? t('unchanged') : undefined}
            />
          </Field>
          {panel.action === 'product' && (
            <CategorySelect categories={categories} current={panel.row.category} />
          )}
          {panel.action === 'warehouse' && (
            <Field label={t('code')}>
              <Input name="code" maxLength={24} required pattern=".*\S.*" />
            </Field>
          )}
        </>
      )}
      <FormFooter {...props} />
    </form>
  )
}
