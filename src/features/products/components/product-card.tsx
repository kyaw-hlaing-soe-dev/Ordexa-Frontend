import { useTranslation } from 'react-i18next'
import { ChevronRight, Package } from 'lucide-react'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import type { ProductRow } from '../api/products.api'
import { stockStatus, optionLabel, type Panel } from '../types/catalog'
export type Actions = { readOnly: boolean; open: (panel: Panel) => void }
export type ItemProps = Actions & { row: ProductRow }
export function Identity({ row }: { row: ProductRow }) {
  const { t } = useTranslation('products')
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-surface-shell text-muted-text sm:flex">
        <Package size={20} aria-hidden />
      </div>
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <strong className="font-semibold text-text-primary">
          {row.options?.length ? (row.productName ?? row.name) : row.name}
        </strong>
        <div className="type-secondary">
          {[row.sku, optionLabel(row.options ?? [])].filter(Boolean).join(' · ')}
        </div>
        {row.warehouses
          .filter((w) => w.alertAt !== undefined && w.available <= w.alertAt)
          .map((w) => (
            <p key={w.id} className="text-sm text-warning">
              {w.name} · {t('low')} ({w.available})
            </p>
          ))}
      </div>
    </div>
  )
}
export function Status({ row }: { row: ProductRow }) {
  const { t } = useTranslation('products')
  const status = stockStatus(row)
  return (
    <Badge
      className="rounded-full border-transparent px-2.5 py-1"
      variant={status === 'out' ? 'danger' : status === 'low' ? 'warning' : 'success'}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {t(status)}
    </Badge>
  )
}
export function RowActions({ row, open, readOnly }: ItemProps) {
  const { t } = useTranslation('products')
  return (
    <div className="flex flex-wrap items-center justify-end gap-1">
      {!readOnly && (
        <Button
          size="sm"
          variant="secondary"
          aria-label={t('recordStock') + ' ' + row.sku}
          onClick={() => open({ action: 'stock', row })}
        >
          {t('recordStock')}
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        aria-label={t('details') + ' ' + row.sku}
        onClick={() => open({ action: 'details', row })}
      >
        {t('details')}
        <ChevronRight size={15} aria-hidden />
      </Button>
    </div>
  )
}
export function ProductCard(props: ItemProps) {
  const { row } = props
  const { t } = useTranslation('products')
  return (
    <article className="grid min-w-0 content-between gap-4 rounded-ds-lg border border-border-card bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <Identity row={row} />
        <Status row={row} />
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="type-secondary">{t('price')}</dt>
          <dd className="font-semibold tabular-nums wrap-anywhere">
            {Number(row.price).toLocaleString('en-US')} MMK
          </dd>
        </div>
        <div>
          <dt className="type-secondary">{t('inStock')}</dt>
          <dd className="font-semibold tabular-nums">{row.remaining}</dd>
        </div>
      </dl>
      <RowActions {...props} />
    </article>
  )
}
