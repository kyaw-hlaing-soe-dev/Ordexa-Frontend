import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, X } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  CategorySelect,
  Field,
  FormFooter,
  WarehouseSelect,
  type FormProps,
} from './catalog-fields'
import { optionLabel } from '../types/catalog'

export function VariantEditor(props: FormProps) {
  const { panel, save, rows, demo, warehouses, categories } = props
  const { t } = useTranslation('products')
  const [options, setOptions] = useState<string[]>([])
  const [labelsById, setLabelsById] = useState<Record<string, string>>({})
  const [variants, setVariants] = useState(['first'])
  const [error, setError] = useState('')
  const [duplicates, setDuplicates] = useState<string[]>([])
  const parent = panel.row
  return (
    <form
      className="grid min-w-0 gap-5"
      onChange={() => {
        setError('')
        setDuplicates([])
      }}
      onSubmit={(e) => {
        e.preventDefault()
        const fields = new FormData(e.currentTarget)
        const get = (key: string) => String(fields.get(key) ?? '').trim()
        const names = options.map((o) => get(o))
        if (new Set(names.map((n) => n.toLowerCase())).size !== names.length)
          return setError('duplicateOption')
        const items = variants.map((id) => ({
          sku: get('sku' + id),
          price: get('price' + id),
          stock: Number(get('stock' + id)),
          options: options.map((o, i) => ({ name: names[i], value: get(o + id) })),
        }))
        const skus = items.map((i) => i.sku.toLowerCase())
        const conflicts = variants.filter(
          (_, i) =>
            skus.indexOf(skus[i]) !== skus.lastIndexOf(skus[i]) ||
            rows.some((r) => r.sku.toLowerCase() === skus[i]),
        )
        if (conflicts.length) {
          setDuplicates(conflicts)
          return setError('duplicate')
        }
        const labels = items.map((i) => optionLabel(i.options))
        if (labels.some((label) => label.length > 160)) return setError('labelLength')
        if (new Set(labels.map((l) => l.toLowerCase())).size !== items.length)
          return setError('sameOptions')
        save({
          action: 'create',
          parent,
          name: parent?.name ?? get('name'),
          categoryId: get('categoryId') || undefined,
          warehouseId: get('warehouseId') || undefined,
          reorder: Number(get('reorder')),
          variants: items,
          locationAlerts: demo
            ? Object.fromEntries(
                warehouses.flatMap((w) =>
                  get('alert' + w.id) ? [[w.id, Number(get('alert' + w.id))]] : [],
                ),
              )
            : undefined,
        })
      }}
    >
      {parent ? (
        <strong className="wrap-anywhere">{parent.name}</strong>
      ) : (
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <Field label={t('name')}>
            <Input
              name="name"
              required
              maxLength={180}
              pattern=".*\S.*"
              placeholder={t('nameExample')}
            />
          </Field>
          <CategorySelect categories={categories} />
        </div>
      )}
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold">{t('options')}</h3>
            <p className="type-secondary">{t('optionHint')}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => setOptions([...options, crypto.randomUUID()])}
          >
            <Plus size={16} />
            {t('addOption')}
          </Button>
        </div>
        {options.map((o, i) => (
          <div key={o} className="flex items-center gap-1">
            <Input
              aria-label={t('optionName') + ' ' + (i + 1)}
              name={o}
              placeholder={t('optionName')}
              required
              pattern=".*\S.*"
              maxLength={60}
              onChange={(e) => setLabelsById({ ...labelsById, [o]: e.target.value })}
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={t('removeOption') + ' ' + (i + 1)}
              disabled={options.length === 1 && variants.length > 1}
              onClick={() => setOptions(options.filter((key) => key !== o))}
            >
              <X size={16} />
            </Button>
          </div>
        ))}
      </div>
      {variants.map((id, i) => (
        <fieldset
          className="grid min-w-0 gap-3 rounded-ds-lg border border-border-card bg-surface-shell/60 p-4"
          key={id}
        >
          <div className="flex items-center justify-between">
            <strong>{options.length ? t('variant') + ' ' + (i + 1) : t('pricing')}</strong>
            {variants.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setVariants(variants.filter((key) => key !== id))}
              >
                {t('remove')}
              </Button>
            )}
          </div>
          {options.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {options.map((o) => (
                <label key={o} className="grid min-w-0 gap-1.5 text-sm font-medium">
                  <span className="wrap-anywhere">{labelsById[o] || t('optionValue')}</span>
                  <Input name={o + id} required maxLength={80} pattern=".*\S.*" />
                </label>
              ))}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t('sku')}>
              <Input
                name={'sku' + id}
                placeholder="SKU-001"
                required
                maxLength={180}
                pattern=".*\S.*"
                aria-invalid={duplicates.includes(id)}
              />
            </Field>
            <Field label={t('mmk')}>
              <Input
                name={'price' + id}
                inputMode="numeric"
                required
                pattern="[0-9]{1,12}"
                placeholder="15000"
              />
            </Field>
            <Field label={t('opening')}>
              <Input
                name={'stock' + id}
                inputMode="numeric"
                type="number"
                required
                defaultValue="0"
                min={0}
                max={10000000}
              />
            </Field>
          </div>
        </fieldset>
      ))}
      {options.length > 0 &&
        (demo ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => setVariants([...variants, crypto.randomUUID()])}
          >
            <Plus size={16} />
            {t('addVariant')}
          </Button>
        ) : (
          <p className="type-secondary">{t('oneVariant')}</p>
        ))}
      <div className="grid gap-3 sm:grid-cols-2">
        <WarehouseSelect locations={warehouses} />
        <Field label={t(demo ? 'reorder' : 'localReorder')}>
          <Input
            name="reorder"
            type="number"
            inputMode="numeric"
            min={0}
            max={10000000}
            defaultValue={5}
            required
          />
        </Field>
      </div>
      {demo && warehouses.length > 1 && (
        <details>
          <summary className="cursor-pointer font-medium">{t('locationAlerts')}</summary>
          <p className="type-secondary my-2">{t('alertsHint')}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {warehouses.map((w) => (
              <Field key={w.id} label={w.name}>
                <Input
                  type="number"
                  name={'alert' + w.id}
                  min={0}
                  max={10000000}
                  placeholder={t('off')}
                />
              </Field>
            ))}
          </div>
        </details>
      )}
      <FormFooter {...props} error={error || props.error} />
    </form>
  )
}
