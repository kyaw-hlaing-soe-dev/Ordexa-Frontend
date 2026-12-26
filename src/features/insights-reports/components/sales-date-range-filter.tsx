import { TableToolbar } from '@/shared/components/data-table/data-table'
import { useTranslation } from 'react-i18next'
import type { ReactNode } from 'react'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { getCustomDateRangeError } from '../sales-overview-date'
import type { SalesDatePreset, SalesDateRange } from '../sales-overview.types'

interface SalesDateRangeFilterProps {
  dateRange: SalesDateRange
  onPresetChange: (preset: SalesDatePreset) => void
  onCustomDateChange: (field: 'startDate' | 'endDate', value: string) => void
  actions: ReactNode
}

const PRESETS: SalesDatePreset[] = ['today', 'week', 'month', 'quarter', 'year', 'custom']
const TRANSACTION_PRESETS: SalesDatePreset[] = ['today', 'week', 'month', 'year', 'custom']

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
        <div className="min-w-0 flex-1">
          {showLabel ? (
            <p className="mb-2 text-sm font-semibold text-label">{t('dateRange.label')}</p>
          ) : null}
          <div
            role="group"
            aria-label={t(groupLabel ?? 'dateRange.label')}
            className="flex flex-wrap items-center gap-2"
          >
            {presets.map((preset) => (
              <Button
                key={preset}
                type="button"
                variant={dateRange.preset === preset ? 'default' : 'outline'}
                size="sm"
                className="whitespace-nowrap"
                aria-pressed={dateRange.preset === preset}
                onClick={() => onPresetChange(preset)}
              >
                {t(`dateRange.presets.${preset}`)}
              </Button>
            ))}
          </div>
        </div>
        {actions && <div className="ml-auto max-w-full">{actions}</div>}
      </TableToolbar>

      {dateRange.preset === 'custom' ? (
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-sm font-semibold text-label">
            {t('dateRange.customLegend')}
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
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
