import { ChartColumn, ChartLine } from 'lucide-react'
import { useState, type ReactNode } from 'react'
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

export function SalesTrendChart({
  chartData,
  children,
}: {
  children?: ReactNode
  chartData: SalesOverviewChartPoint[]
}) {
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
  const totalSales = data.reduce((sum, p) => sum + p.sales, 0)

  return (
    <WorkspaceCard contentClassName="h-full p-4 sm:p-5">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="type-card font-semibold text-text-primary">{t('chart.title')}</h2>
          <p className="type-secondary mt-0.5">{t('chart.' + period + 'Help')}</p>
          {data.length > 0 && Number.isSafeInteger(totalSales) ? (
            <p className="mt-2 text-xl font-bold tracking-tight tabular-nums text-text-primary">
              {formatMmk(totalSales)}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-ds-md border border-border-card bg-surface-shell p-1">
            {[false, true].map((kind) => (
              <button
                key={String(kind)}
                type="button"
                onClick={() => setBars(kind)}
                aria-pressed={bars === kind}
                aria-label={t(kind ? 'chart.bars' : 'chart.line')}
                title={t(kind ? 'chart.bars' : 'chart.line')}
                className="rounded-ds-sm p-2 text-text-secondary transition-colors hover:text-text-primary aria-pressed:bg-surface aria-pressed:text-[var(--color-suite)] aria-pressed:shadow-panel"
              >
                {kind ? <ChartColumn size={17} /> : <ChartLine size={17} />}
              </button>
            ))}
          </div>
          <div
            role="group"
            aria-label={t('chart.period')}
            className="flex max-w-full flex-wrap gap-1 rounded-ds-md border border-border-card bg-surface-shell p-1"
          >
            {periods.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPeriod(key)}
                aria-pressed={period === key}
                className="min-h-8 rounded-ds-sm px-3 text-xs font-medium text-text-secondary transition-colors hover:text-text-primary aria-pressed:bg-brand aria-pressed:font-semibold aria-pressed:text-on-brand sm:text-sm"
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
          <div className="h-72 w-full" role="img" aria-label={t('chart.accessibleSummary')}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="ordexaSalesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-suite)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="var(--color-suite)" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="var(--color-border-card)"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: 'var(--color-border-card)' }}
                  tickMargin={8}
                  minTickGap={32}
                  interval={data.length > 20 ? 3 : data.length > 12 ? 1 : 0}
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
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.range ?? ''}
                  formatter={(value) => formatMmk(Number(value))}
                  contentStyle={{
                    borderRadius: 'var(--radius-ds-md)',
                    borderColor: 'var(--color-border-card)',
                    backgroundColor: 'var(--color-surface)',
                    boxShadow: 'var(--shadow-raised)',
                    color: 'var(--color-text-primary)',
                    fontSize: '0.875rem',
                  }}
                  labelStyle={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}
                />
                {bars ? (
                  <Bar
                    dataKey="sales"
                    name={t('chart.salesLabel')}
                    fill="var(--color-suite)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={44}
                    isAnimationActive={false}
                  />
                ) : (
                  <Area
                    isAnimationActive={false}
                    dot={
                      data.length <= 14
                        ? {
                            r: 3.5,
                            fill: 'var(--color-surface)',
                            stroke: 'var(--color-suite)',
                            strokeWidth: 2,
                          }
                        : false
                    }
                    type="monotone"
                    dataKey="sales"
                    name={t('chart.salesLabel')}
                    stroke="var(--color-suite)"
                    strokeWidth={2.5}
                    fill="url(#ordexaSalesFill)"
                    activeDot={{
                      r: 5.5,
                      strokeWidth: 2,
                      stroke: 'var(--color-suite)',
                      fill: 'var(--color-surface)',
                    }}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          {children}
          <details
            onToggle={(e) => setShowValues(e.currentTarget.open)}
            className="mt-4 border-t border-border-card pt-3"
          >
            <summary className="cursor-pointer text-sm font-medium text-[var(--color-suite-hover)] hover:underline">
              {t('chart.table')}
            </summary>
            {showValues && (
              <div className="mt-3 max-h-64 overflow-auto rounded-ds-md border border-border-card">
                <table className="workspace-table w-full text-sm tabular-nums">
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
                        <td className="text-right font-medium">{formatMmk(row.sales)}</td>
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
