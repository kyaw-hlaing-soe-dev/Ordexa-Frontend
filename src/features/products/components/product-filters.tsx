import { useTranslation } from 'react-i18next'
import { Boxes, PackageCheck, PackageMinus, PackageX, LayoutGrid, List } from 'lucide-react'
import { SearchInput } from '@/shared/components/common/search-input'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'
import type { ProductRow } from '../api/products.api'
import { stockStatus } from '../types/catalog'

const filters = [
  ['all', Boxes, 'text-text-body bg-surface-shell'],
  ['healthy', PackageCheck, 'text-success bg-success/10'],
  ['low', PackageMinus, 'text-warning bg-warning/10'],
  ['out', PackageX, 'text-danger bg-danger/10'],
] as const
export function ProductFilters({
  rows,
  params,
  set,
}: {
  rows: ProductRow[]
  params: URLSearchParams
  set: (key: string, value: string) => void
}) {
  const { t } = useTranslation('products')
  const cards = params.get('view') === 'cards'
  const categories = [...new Set(rows.flatMap((r) => (r.category ? [r.category] : [])))].sort()
  return (
    <>
      <div className="grid grid-cols-2 gap-2 @3xl:grid-cols-4 @3xl:gap-4">
        {filters.map(([key, Icon, color]) => {
          const active = (params.get('status') || 'all') === key
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => set('status', active || key === 'all' ? '' : key)}
              className={cn(
                'flex min-w-0 items-center gap-3 rounded-ds-lg border bg-surface p-3 text-left transition-colors hover:bg-surface-shell @3xl:p-4',
                active ? 'border-brand ring-1 ring-brand' : 'border-border-card',
              )}
            >
              <span
                className={cn(
                  'hidden size-10 shrink-0 items-center justify-center rounded-xl @sm:flex',
                  color,
                )}
              >
                <Icon size={21} aria-hidden />
              </span>
              <span className="flex flex-col">
                <span className="type-secondary">{t(key)}</span>
                <strong className="text-2xl font-semibold tabular-nums">
                  {key === 'all' ? rows.length : rows.filter((r) => stockStatus(r) === key).length}
                </strong>
              </span>
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          wrapperClassName="max-w-none @xl:flex-1"
          placeholder={t('search')}
          aria-label={t('search')}
          value={params.get('q') ?? ''}
          onChange={(e) => set('q', e.target.value)}
        />
        <select
          className="field-control min-w-0 flex-1 @xl:max-w-56"
          aria-label={t('category')}
          value={params.get('category') ?? ''}
          onChange={(e) => set('category', e.target.value)}
        >
          <option value="">{t('allcategory')}</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <div className="hidden rounded-ds-md bg-surface-shell p-1 @4xl:flex">
          {(
            [
              ['list', List],
              ['cards', LayoutGrid],
            ] as const
          ).map(([k, Icon]) => (
            <Button
              key={k}
              size="icon"
              variant="ghost"
              className="size-9 aria-pressed:bg-surface aria-pressed:shadow-sm"
              aria-pressed={cards === (k === 'cards')}
              aria-label={t(k)}
              onClick={() => set('view', k === 'cards' ? k : '')}
            >
              <Icon size={18} />
            </Button>
          ))}
        </div>
      </div>
    </>
  )
}
