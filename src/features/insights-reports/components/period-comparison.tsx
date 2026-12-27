import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { fetchSales, type Filter } from '../api/sales'
import { money } from '../sales-files'
import { previousPeriod } from '../sales-overview-date'
import type { SalesDateBounds } from '../sales-overview.types'

type Props = { current: string; bounds: SalesDateBounds } & (
  { shop: string; search: string } | { demoSales: string }
)
export function PeriodComparison(props: Props) {
  const { t } = useTranslation('insightsReports')
  const [open, setOpen] = useState(false)
  const prev = previousPeriod(props.bounds)
  const filter: Filter = {
    from: prev.startDate,
    to: prev.endDate,
    search: 'search' in props ? props.search : '',
  }
  if (filter.from < '1900-01-01') return null
  return (
    <details
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="mt-3 border-t border-border-card pt-3"
    >
      <summary className="cursor-pointer text-sm font-medium text-[var(--color-suite-hover)] hover:underline">
        {t('chart.compare')}
      </summary>
      {open && (
        <div
          className="mt-3 rounded-ds-md border border-border-card bg-surface-shell p-3.5 text-sm"
          role="status"
        >
          <p className="type-secondary">
            {filter.from} – {filter.to}
          </p>
          {'demoSales' in props ? (
            <Totals current={props.current} previous={props.demoSales} />
          ) : (
            <LiveTotals shop={props.shop} filter={filter} current={props.current} />
          )}
        </div>
      )}
    </details>
  )
}
function LiveTotals({ shop, filter, current }: { shop: string; filter: Filter; current: string }) {
  const { t } = useTranslation('insightsReports')
  const report = useQuery({
    queryKey: ['businesses', shop, 'sales-overview', filter, 1],
    queryFn: ({ signal }) => fetchSales(shop, filter, 1, signal),
    retry: false,
  })
  if (report.isError)
    return (
      <button
        className="mt-2 min-h-10 font-medium text-[var(--color-suite-hover)] underline"
        onClick={() => void report.refetch()}
      >
        {t('chart.retry')}
      </button>
    )
  if (!report.data) return <p className="mt-2 type-secondary">{t('chart.loading')}</p>
  return <Totals previous={report.data.sales} current={current} />
}
function Totals({ current, previous }: { current: string; previous: string }) {
  const { t } = useTranslation('insightsReports')
  const delta = BigInt(current) - BigInt(previous)
  const deltaTone =
    delta > 0n
      ? 'text-success'
      : delta < 0n
        ? 'text-danger'
        : 'text-text-primary'
  return (
    <dl className="mt-2.5 flex flex-wrap gap-x-8 gap-y-2 tabular-nums">
      <div>
        <dt className="type-secondary">{t('chart.salesLabel')}</dt>
        <dd className="font-semibold text-text-primary">{money(previous)}</dd>
      </div>
      <div>
        <dt className="type-secondary">{t('chart.difference')}</dt>
        <dd className={`font-semibold ${deltaTone}`}>
          {delta > 0 ? '+' : ''}
          {money(String(delta))}
        </dd>
      </div>
    </dl>
  )
}
