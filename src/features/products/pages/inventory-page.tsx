import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { Boxes } from 'lucide-react'
import { PageHeader } from '@/shared/components/common/page-header'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Button } from '@/shared/components/ui/button'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { ProductFilters } from '../components/product-filters'
import type { Update } from '../components/product-form'
import { VariantEditor } from '../components/variant-editor'
import { ProductCard } from '../components/product-card'
import { ProductTable } from '../components/product-table'
import { balances, today } from '../utils/demo-inventory'
import { sample } from '../utils/sample'
import { cn } from '@/shared/lib/utils'

// Keep the public preview across route changes in this tab only.
let preview = sample()

export function InventoryPage({ title, menuButton }: { title: string; menuButton: ReactNode }) {
  const { t } = useTranslation('products')
  const [data, setData] = useState(() => preview)
  const [notice, setNotice] = useState('')
  const [params, setParams] = useSearchParams()

  function set(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setNotice('')
  }

  const update: Update = (change) => {
    const draft = structuredClone(preview)
    try {
      change(draft)
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'invalid')
      return error instanceof Error ? error.message : 'invalid'
    }
    preview = draft
    setData(draft)
    setNotice('saved')
    return undefined
  }

  const categories = [...new Set(data.products.map((product) => product.category))]
  const category = params.get('category') ?? ''
  const status = params.get('status')
  const query = params.get('q')?.trim().toLowerCase() ?? ''
  const rows = data.products.map((product) => ({
    ...product,
    ...balances(data, product.sku, '', today()),
  }))
  const filtered = rows.filter((row) => {
    const matchesQuery = [row.name, row.sku, row.category, row.size, row.color].some((value) =>
      value.toLowerCase().includes(query),
    )
    const matchesStatus =
      status === 'low'
        ? row.inStock > 0 && row.inStock <= row.reorder
        : status === 'out'
          ? row.inStock === 0
          : status === 'healthy'
            ? row.inStock > row.reorder
            : true
    return (!category || row.category === category) && matchesQuery && matchesStatus
  })
  const cards = params.get('view') === 'cards'
  const inStock = rows.reduce((total, row) => total + row.inStock, 0)

  return (
    <>
      <PageHeader
        title={title}
        menuButton={menuButton}
        actions={<VariantEditor update={update} />}
      />
      <div className="mx-auto flex max-w-6xl flex-col gap-4 p-panel md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="type-secondary">{t('demo')}</p>
          <span role="status" className={notice === 'saved' ? 'text-success' : 'text-danger'}>
            {notice ? t(notice) : ''}
          </span>
        </div>
        <div className="grid max-w-sm gap-3">
          <WorkspaceCard contentClassName="flex h-full flex-col justify-between gap-2">
            <div className="flex items-start justify-between gap-2">
              <span className="type-secondary">{t('inStock')}</span>
              <Boxes aria-hidden className="size-5 shrink-0" />
            </div>
            <strong className="text-2xl tabular-nums">{inStock}</strong>
          </WorkspaceCard>
        </div>
        <WorkspaceCard contentClassName="flex flex-col gap-4">
          <ProductFilters params={params} set={set} categories={categories} />
          {!filtered.length ? (
            <EmptyState
              title={t('noMatch')}
              action={
                <Button variant="outline" onClick={() => setParams({})}>
                  {t('clear')}
                </Button>
              }
            />
          ) : (
            <>
              {!cards && (
                <div className="hidden lg:block">
                  <ProductTable rows={filtered} update={update} />
                </div>
              )}
              <div
                className={cn('grid gap-3 md:grid-cols-2', cards ? 'xl:grid-cols-3' : 'lg:hidden')}
              >
                {filtered.map((row) => (
                  <ProductCard key={row.sku} row={row} update={update} />
                ))}
              </div>
            </>
          )}
        </WorkspaceCard>
      </div>
    </>
  )
}
