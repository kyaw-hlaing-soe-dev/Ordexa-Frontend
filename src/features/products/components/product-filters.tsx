import { useTranslation } from 'react-i18next'
import { LayoutGrid, List } from 'lucide-react'
import { SearchInput } from '@/shared/components/common/search-input'
import { Button } from '@/shared/components/ui/button'
import { Choice } from './product-form'

export function ProductFilters({
  params,
  set,
  categories,
}: {
  params: URLSearchParams
  set: (key: string, v: string) => void
  categories: string[]
}) {
  const { t } = useTranslation('products')
  const cards = params.get('view') === 'cards'
  function filter(key: string, items: string[], labels = items) {
    const options = ['*', ...items.map((v) => 'v' + v)]
    const value = 'v' + (params.get(key) ?? '')
    return (
      <div className="min-w-36 flex-1">
        <Choice
          label={t(key)}
          options={options}
          labels={[t('all' + key), ...labels]}
          value={options.includes(value) ? value : '*'}
          onChange={(v) => set(key, v.slice(1))}
        />
      </div>
    )
  }
  return (
    <div className="flex flex-wrap gap-2">
      <SearchInput
        wrapperClassName="max-w-none lg:max-w-sm"
        aria-label={t('search')}
        placeholder={t('search')}
        value={params.get('q') ?? ''}
        onChange={(e) => set('q', e.target.value)}
      />
      {filter('category', categories)}
      {filter('status', ['low', 'out', 'healthy'], [t('low'), t('out'), t('healthy')])}
      <Button
        className="hidden lg:inline-flex"
        size="icon"
        variant="outline"
        aria-label={t(cards ? 'list' : 'cards')}
        onClick={() => set('view', cards ? '' : 'cards')}
      >
        {cards ? <List className="size-4" /> : <LayoutGrid className="size-4" />}
      </Button>
    </div>
  )
}
