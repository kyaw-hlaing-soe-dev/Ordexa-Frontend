import { TableToolbar } from '@/shared/components/data-table/data-table'
import { useTranslation } from 'react-i18next'
import type { ReactNode } from 'react'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Input } from '@/shared/components/ui/input'
import { getCustomDateRangeError } from '../sales-overview-date'
import type { SalesDatePreset, SalesDateRange } from '../sales-overview.types'

interface SalesDateRangeFilterProps {
  dateRange: SalesDateRange
  onPresetChange: (preset: SalesDatePreset) => void
  onCustomDateChange: (field: 'startDate' | 'endDate', value: string) => void
  actions: ReactNode
}

const PRESETS: SalesDatePreset[] = [
  'today',
  'rolling7',
  'rolling30',
  'week',
  'month',
  'quarter',
  'year',
  'custom',
]
const TRANSACTION_PRESETS: SalesDatePreset[] = [
  'today',
  'rolling7',
  'rolling30',
  'week',
  'month',
  'year',
  'custom',
]

export function SalesDateRangeFilter({
  dateRange,
  onPresetChange,
  onCustomDateChange,
  actions,
}: SalesDateRangeFilterProps) {
  return (
    <WorkspaceCard contentClassName="space-y-4">
      <SalesDateRangeControls
        dateRange={dateRange}
        onPresetChange={onPresetChange}
        onCustomDateChange={onCustomDateChange}
        actions={actions}
        presets={PRESETS}
        showLabel
      />
    </WorkspaceCard>
  )
}

export function SalesTransactionDateRangeControls(
  props: Omit<SalesDateRangeFilterProps, 'actions'> & { actions: ReactNode },
) {
  return (
    <SalesDateRangeControls
      {...props}
      presets={TRANSACTION_PRESETS}
      showLabel
      groupLabel="transactions.dateRangeLabel"
    />
  )
}

function SalesDateRangeControls({
  dateRange,
  onPresetChange,
  onCustomDateChange,
  actions,
  presets,
  showLabel = false,
  groupLabel,
}: SalesDateRangeFilterProps & {
  presets: SalesDatePreset[]
  showLabel?: boolean
  groupLabel?: string
}) {
  const { t } = useTranslation('insightsReports')
  const customDateError = getCustomDateRangeError(dateRange)

  return (
    <div className="space-y-4">
      <TableToolbar>
        <div className="min-w-0 flex-1 basis-40">
          {showLabel ? (
            <p className="mb-2 text-sm font-semibold text-label">{t('dateRange.label')}</p>
          ) : null}
          <select
            className="field-control sm:hidden"
            aria-label={t(groupLabel ?? 'dateRange.label')}
            value={dateRange.preset}
            onChange={(e) => {
              const preset = presets.find((value) => value === e.target.value)
              if (preset) onPresetChange(preset)
            }}
          >
            {presets.map((preset) => (
              <option key={preset} value={preset}>
                {t('dateRange.presets.' + preset)}
              </option>
            ))}
          </select>
          <div
            role="group"
            aria-label={t(groupLabel ?? 'dateRange.label')}
            className="hidden max-w-full flex-wrap items-center gap-1 rounded-ds-md border border-border-card bg-surface-shell p-1 sm:inline-flex"
          >
            {presets.map((preset) => {
              const active = dateRange.preset === preset
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onPresetChange(preset)}
                  className={
                    active
                      ? 'min-h-8 whitespace-nowrap rounded-ds-sm bg-brand px-3 py-1 text-xs font-semibold text-on-brand shadow-panel transition-colors sm:text-sm'
                      : 'min-h-8 whitespace-nowrap rounded-ds-sm px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-surface hover:text-text-primary sm:text-sm'
                  }
                >
                  {t(`dateRange.presets.${preset}`)}
                </button>
              )
            })}
          </div>
        </div>
        {actions && <div className="ml-auto max-w-full self-end">{actions}</div>}
      </TableToolbar>

      {dateRange.preset === 'custom' ? (
        <fieldset className="min-w-0 border-t border-border-card pt-3.5">
          <legend className="sr-only">{t('dateRange.customLegend')}</legend>
          <div className="grid gap-3 sm:max-w-lg sm:grid-cols-2">
            <label className="min-w-0">
              <span className="mb-1 block text-xs font-medium text-muted-text">
                {t('dateRange.startDate')}
              </span>
              <Input
                type="date"
                value={dateRange.startDate}
                aria-invalid={customDateError === 'invalid'}
                onChange={(event) => onCustomDateChange('startDate', event.currentTarget.value)}
              />
            </label>
            <label className="min-w-0">
              <span className="mb-1 block text-xs font-medium text-muted-text">
                {t('dateRange.endDate')}
              </span>
              <Input
                type="date"
                value={dateRange.endDate}
                aria-invalid={customDateError === 'invalid'}
                onChange={(event) => onCustomDateChange('endDate', event.currentTarget.value)}
              />
            </label>
          </div>
          {customDateError ? (
            <p role="status" className="mt-2 text-sm text-danger">
              {t(`dateRange.errors.${customDateError}`)}
            </p>
          ) : null}
        </fieldset>
      ) : null}
    </div>
  )
}
