import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'
import type { ProductRow, Warehouse, ProductCategory } from '../api/products.api'
import type { CatalogCommand, Panel } from '../types/catalog'
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium">
      {label}
      {children}
    </label>
  )
}
export function WarehouseSelect({
  locations,
  onChange,
}: {
  locations: Warehouse[]
  onChange?: (id: string) => void
}) {
  const { t } = useTranslation('products')
  const first = locations.find((w) => w.isDefault) ?? locations[0]
  if (locations.length <= 1)
    return <input type="hidden" name="warehouseId" value={first?.id ?? ''} />
  return (
    <Field label={t('warehouseId')}>
      <select
        className="field-control"
        name="warehouseId"
        defaultValue={first.id}
        onChange={(e) => onChange?.(e.target.value)}
      >
        {locations.map((w) => (
          <option value={w.id} key={w.id}>
            {w.name}
          </option>
        ))}
      </select>
    </Field>
  )
}
export function CategorySelect({
  categories,
  current,
}: {
  categories: ProductCategory[]
  current?: string | null
}) {
  const { t } = useTranslation('products')
  return (
    <Field label={t('category')}>
      <select
        name="categoryId"
        className="field-control"
        defaultValue={categories.find((c) => c.name === current)?.id ?? ''}
      >
        <option value="">{t('uncategorized')}</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </Field>
  )
}

export type FormProps = {
  businessId: string
  panel: Panel
  categories: ProductCategory[]
  warehouses: Warehouse[]
  rows: ProductRow[]
  demo: boolean
  readOnly: boolean
  pending: boolean
  error: string
  save: (cmd: CatalogCommand) => void
  close: () => void
  open: (panel: Panel) => void
}
export function FormFooter({ pending, error, close }: FormProps) {
  const { t } = useTranslation('products')
  return (
    <div className="sticky -bottom-panel -mb-panel sm:-bottom-6 sm:-mb-6 z-10 grid gap-2 border-t border-border-card bg-surface py-3">
      {error && (
        <p role="alert" className="text-sm text-danger">
          {t(error)}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={close} disabled={pending}>
          {t('cancel')}
        </Button>
        <Button type="submit" disabled={pending}>
          {t(pending ? 'saving' : 'save')}
        </Button>
      </div>
    </div>
  )
}
