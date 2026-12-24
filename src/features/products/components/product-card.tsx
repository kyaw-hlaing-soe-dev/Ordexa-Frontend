import { useTranslation } from 'react-i18next'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
} from '@/shared/components/ui/dialog'
import type { Product } from '../types/inventory.types'
import type { balances } from '../utils/demo-inventory'
import { ProductEditor, VariantEditor } from './variant-editor'
import type { Update } from './product-form'

export type Row = Product & ReturnType<typeof balances>
export type ItemProps = { row: Row; update: Update }

export function Identity({ row }: { row: Row }) {
  return (
    <div className="break-words">
      <strong>{row.name}</strong>
      <div className="type-secondary">
        {[row.sku, row.size, row.color].filter(Boolean).join(' · ')}
      </div>
    </div>
  )
}

export function Status({ row }: { row: Row }) {
  const { t } = useTranslation('products')
  return row.inStock === 0 ? (
    <Badge variant="danger">{t('out')}</Badge>
  ) : row.inStock <= row.reorder ? (
    <Badge variant="warning">{t('low')}</Badge>
  ) : (
    <Badge variant="success">{t('healthy')}</Badge>
  )
}

export function Details({ row, update }: ItemProps) {
  const { t } = useTranslation('products')
  const variant = [row.color, row.size].filter(Boolean).join(' · ') || t('none')
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={t('details') + ' ' + row.sku}>
          {t('details')}
        </Button>
      </DialogTrigger>
      <DialogContent className="break-words" closeLabel={t('close')}>
        <DialogTitle>{row.name}</DialogTitle>
        <DialogDescription>{row.category}</DialogDescription>
        <dl className="grid grid-cols-2 gap-3 rounded-ds-lg border border-border-card bg-surface-shell p-4">
          <div>
            <dt className="type-secondary">{t('variant')}</dt>
            <dd className="font-semibold">{variant}</dd>
          </div>
          <div>
            <dt className="type-secondary">{t('sku')}</dt>
            <dd className="font-semibold">{row.sku}</dd>
          </div>
          <div>
            <dt className="type-secondary">{t('inStock')}</dt>
            <dd className="font-semibold tabular-nums">{row.inStock}</dd>
          </div>
          <div>
            <dt className="type-secondary">{t('status')}</dt>
            <dd>
              <Status row={row} />
            </dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-2">
          <ProductEditor product={row} update={update} />
          <VariantEditor product={row} update={update} />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function ProductCard({ row, update }: ItemProps) {
  const { t } = useTranslation('products')
  return (
    <WorkspaceCard contentClassName="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <Identity row={row} />
        <Status row={row} />
      </div>
      <dl className="grid grid-cols-2 gap-2">
        <div>
          <dt className="type-secondary">{t('inStock')}</dt>
          <dd className="type-card tabular-nums">{row.inStock}</dd>
        </div>
        <div>
          <dt className="type-secondary">{t('variant')}</dt>
          <dd className="type-card break-words">
            {[row.color, row.size].filter(Boolean).join(' · ') || t('none')}
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Details row={row} update={update} />
      </div>
    </WorkspaceCard>
  )
}
