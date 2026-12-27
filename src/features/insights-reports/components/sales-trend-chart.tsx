import { ChartColumn, ChartLine } from 'lucide-react'
import { useState } from 'react'
import { groupSales, type Period } from '../sales-periods'
import { useTranslation } from 'react-i18next'
import {
  Area,
  ComposedChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { formatMmk } from '@/shared/lib/currency'
import { formatWorkspaceDate } from '@/shared/lib/date'
import type { SalesOverviewChartPoint } from '../sales-overview.types'

export function SalesTrendChart({ chartData }: { chartData: SalesOverviewChartPoint[] }) {
  const { t, i18n } = useTranslation('insightsReports')
  const lang = i18n.resolvedLanguage === 'my' ? 'my' : 'en'
  const [showValues, setShowValues] = useState(false)
  const [bars, setBars] = useState(false)
  const [period, setPeriod] = useState<Period>('day')
  const periods = ['day', 'week', 'month'] as const
  const data = groupSales(chartData, period).map((point) => ({
    ...point,
    label: formatWorkspaceDate(point.date, lang, 'axis'),
    range: point.end === point.date ? point.date : point.date + ' – ' + point.end,
  }))

  return (
    <WorkspaceCard contentClassName="h-full">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="type-card font-semibold">{t('chart.title')}</h2>
          <p className="type-secondary mt-1">{t('chart.' + period + 'Help')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-border-card p-1">
            {[false, true].map((kind) => (
              <button
                key={String(kind)}
                type="button"
                onClick={() => setBars(kind)}
                aria-pressed={bars === kind}
                aria-label={t(kind ? 'chart.bars' : 'chart.line')}
                title={t(kind ? 'chart.bars' : 'chart.line')}
                className="rounded-lg p-2.5 text-muted-text hover:bg-row-hover aria-pressed:bg-brand-soft aria-pressed:text-brand"
              >
                {kind ? <ChartColumn size={18} /> : <ChartLine size={18} />}
              </button>
            ))}
          </div>
          <div
            role="group"
            aria-label={t('chart.period')}
            className="flex max-w-full flex-wrap gap-1 rounded-xl bg-surface-shell p-1"
          >
            {periods.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPeriod(key)}
                aria-pressed={period === key}
                className="min-h-10 rounded-lg px-3 text-sm font-medium text-text-secondary hover:bg-brand-soft aria-pressed:bg-brand aria-pressed:text-white"
              >
                {t('chart.' + key)}
              </button>
            ))}
          </div>
        </div>
      </div>
      {data.length ? (
        <>
          <p className="sr-only">{t('chart.accessibleSummary')}</p>
          <div className="h-64 w-full" role="img" aria-label={t('chart.accessibleSummary')}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                <CartesianGrid
                  vertical={false}
                  stroke="var(--color-border-card)"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--color-muted-text)', fontSize: 14 }}
                  tickLine={false}
                  axisLine={{ stroke: 'var(--color-border-card)' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  allowDecimals={false}
                  width={68}
                  tickFormatter={(value: number) =>
                    new Intl.NumberFormat('en', {
                      notation: 'compact',
                      maximumFractionDigits: 1,
                    }).format(value)
                  }
                  tick={{ fill: 'var(--color-muted-text)', fontSize: 14 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.range ?? ''}
                  formatter={(value) => formatMmk(Number(value))}
                  contentStyle={{
                    borderRadius: 'var(--radius-ds-md)',
                    borderColor: 'var(--color-border-card)',
                    color: 'var(--color-text-body)',
                  }}
                  labelStyle={{ color: 'var(--color-muted-text)' }}
                />
                {bars ? (
                  <Bar
                    dataKey="sales"
                    name={t('chart.salesLabel')}
                    fill="var(--color-brand)"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={56}
                    isAnimationActive={false}
                  />
                ) : (
                  <Area
                    isAnimationActive={false}
                    dot={data.length <= 12 ? { r: 3, fill: 'var(--color-brand)' } : false}
                    type="linear"
                    dataKey="sales"
                    name={t('chart.salesLabel')}
                    stroke="var(--color-brand)"
                    strokeWidth={2.5}
                    fill="var(--color-brand)"
                    fillOpacity={0.09}
                    activeDot={{ r: 5, strokeWidth: 2, fill: 'var(--color-surface)' }}
                  />
                )}{' '}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <details
            onToggle={(e) => setShowValues(e.currentTarget.open)}
            className="mt-3 border-t pt-3"
          >
            <summary className="cursor-pointer font-medium text-brand">{t('chart.table')}</summary>
            {showValues && (
              <div className="max-h-64 overflow-auto">
                <table className="w-full text-sm tabular-nums">
                  <thead>
                    <tr>
                      <th scope="col">{t('chart.period')}</th>
                      <th scope="col" className="text-right">
                        {t('chart.salesLabel')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((row) => (
                      <tr key={row.date}>
                        <td>{row.range}</td>
                        <td className="text-right">{formatMmk(row.sales)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </details>
        </>
      ) : (
        <EmptyState title={t('chart.emptyTitle')} description={t('chart.emptyDescription')} />
      )}
    </WorkspaceCard>
  )
}
