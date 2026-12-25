import { useState } from 'react'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { useTranslation } from 'react-i18next'
import { Download, SlidersHorizontal, X } from 'lucide-react'
import { SearchInput } from '@/shared/components/common/search-input'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { ORDER_SOURCES, ORDER_STATUSES, PAYMENT_STATUSES } from '../schemas/order.schema'
import type {
  DateFilterPreset,
  OrderFilters,
  OrderSource,
  OrderStatus,
  PaymentStatus,
} from '../types/order.types'

interface OrderFiltersBarProps {
  filters: OrderFilters
  hasActiveFilters: boolean
  onUpdateFilters: (patch: Partial<OrderFilters>) => void
  onClearFilters: () => void
  onExport: (format: 'csv' | 'excel', scope: 'all' | 'filtered') => void
  totalCount: number
  filteredCount: number
}

const DATE_PRESETS: DateFilterPreset[] = ['today', 'week', 'month', 'year', 'all', 'custom']

export function OrderFiltersBar({
  filters,
  hasActiveFilters,
  onUpdateFilters,
  onClearFilters,
  onExport,
  totalCount,
  filteredCount,
}: OrderFiltersBarProps) {
  const { t } = useTranslation('orders')

  const activeCount = [filters.source, filters.orderStatus, filters.paymentStatus].filter(
    (value) => value !== 'all',
  ).length
  const [expanded, setExpanded] = useState(activeCount > 0)
  const exports = [
    { label: t('export.filteredCsv'), format: 'csv', scope: 'filtered' },
    { label: t('export.filteredExcel'), format: 'excel', scope: 'filtered' },
    { label: t('export.allCsv'), format: 'csv', scope: 'all' },
    { label: t('export.allExcel'), format: 'excel', scope: 'all' },
  ] as const

  return (
    <WorkspaceCard contentClassName="space-y-3">
      <div className="grid grid-cols-2 gap-2 @3xl:grid-cols-[1fr_auto_auto]">
        <SearchInput
          className="min-h-9 py-1.5 text-sm"
          value={filters.search}
          onChange={(e) => onUpdateFilters({ search: e.target.value })}
          placeholder={t('filters.searchPlaceholder')}
          aria-label={t('filters.searchPlaceholder')}
          wrapperClassName="max-w-none col-span-2 @3xl:col-span-1 @3xl:max-w-[92%]"
        />

        <Select
          value={filters.datePreset}
          onValueChange={(value) => onUpdateFilters({ datePreset: value as DateFilterPreset })}
        >
          <SelectTrigger
            className="min-h-9 py-1.5 text-sm"
            aria-label={t('filters.dateRangeLabel')}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DATE_PRESETS.map((preset) => (
              <SelectItem key={preset} value={preset}>
                {t(`dateFilters.${preset}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value=""
          disabled={!totalCount}
          onValueChange={(value) => {
            const item = exports.find((item) => item.scope + item.format === value)
            if (item) onExport(item.format, item.scope)
          }}
        >
          <SelectTrigger className="min-h-9 py-1.5 text-sm" aria-label={t('export.label')}>
            <Download aria-hidden="true" className="hidden size-4 @lg:block" />
            <SelectValue placeholder={t('export.label')} />
          </SelectTrigger>
          <SelectContent>
            {exports.map(({ scope, format, label }) => (
              <SelectItem
                key={scope + format}
                value={scope + format}
                disabled={scope === 'filtered' && !filteredCount}
              >
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {filters.datePreset === 'custom' ? (
        <div className="grid gap-2 @lg:grid-cols-2">
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--color-label)]">
            <span>{t('dateFilters.from')}</span>
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) => onUpdateFilters({ startDate: e.target.value })}
              className="min-w-0 min-h-9 py-1.5"
            />
          </label>
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--color-label)]">
            <span>{t('dateFilters.to')}</span>
            <Input
              type="date"
              value={filters.endDate}
              onChange={(e) => onUpdateFilters({ endDate: e.target.value })}
              className="min-w-0 min-h-9 py-1.5"
            />
          </label>
        </div>
      ) : null}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="w-full @2xl:hidden"
        aria-controls="order-filters"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        {t('filters.label')}
        {activeCount > 0 && ` (${activeCount})`}
      </Button>
      <div
        id="order-filters"
        className={`${expanded ? 'grid' : 'hidden'} gap-2 @2xl:grid @2xl:grid-cols-3`}
      >
        <Select
          value={filters.source}
          onValueChange={(value) => onUpdateFilters({ source: value as OrderSource | 'all' })}
        >
          <SelectTrigger className="w-full min-h-9 py-1.5 text-sm" aria-label={t('filters.source')}>
            <SelectValue placeholder={t('filters.source')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('filters.allSources')}</SelectItem>
            {ORDER_SOURCES.map((source) => (
              <SelectItem key={source} value={source}>
                {source === 'Telegram Bot' ? t('sources.telegramBot') : t('sources.manual')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.orderStatus}
          onValueChange={(value) => onUpdateFilters({ orderStatus: value as OrderStatus | 'all' })}
        >
          <SelectTrigger
            className="w-full min-h-9 py-1.5 text-sm"
            aria-label={t('filters.orderStatus')}
          >
            <SelectValue placeholder={t('filters.orderStatus')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('filters.allStatuses')}</SelectItem>
            {ORDER_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {t(`statuses.${status}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.paymentStatus}
          onValueChange={(value) =>
            onUpdateFilters({ paymentStatus: value as PaymentStatus | 'all' })
          }
        >
          <SelectTrigger
            className="w-full min-h-9 py-1.5 text-sm"
            aria-label={t('filters.paymentStatus')}
          >
            <SelectValue placeholder={t('filters.paymentStatus')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('filters.allPaymentStatuses')}</SelectItem>
            {PAYMENT_STATUSES.map((paymentStatus) => (
              <SelectItem key={paymentStatus} value={paymentStatus}>
                {t(`paymentStatuses.${paymentStatus}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>{' '}
      {hasActiveFilters ? (
        <Button type="button" variant="ghost" size="sm" onClick={onClearFilters}>
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          {t('filters.clear')}
        </Button>
      ) : null}
    </WorkspaceCard>
  )
}
