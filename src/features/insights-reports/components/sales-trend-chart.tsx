import { useTranslation } from 'react-i18next'
import {
  Area,
  AreaChart,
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
  const data = chartData.map((point) => ({
    ...point,
    label: formatWorkspaceDate(point.date, lang, 'axis'),
  }))

  return (
    <WorkspaceCard contentClassName="h-full">
      <div className="mb-4">
        <div>
          <h2 className="type-card font-semibold">{t('chart.title')}</h2>
          <p className="type-secondary mt-1">{t('chart.description')}</p>
        </div>
      </div>
      {data.length ? (
        <>
          <p className="sr-only">{t('chart.accessibleSummary')}</p>
          <div className="h-64 w-full" role="img" aria-label={t('chart.accessibleSummary')}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                <CartesianGrid stroke="var(--color-border-card)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--color-muted-text)', fontSize: 14 }}
                  tickLine={false}
                  axisLine={{ stroke: 'var(--color-border-card)' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  allowDecimals={false}
                  width={90}
                  tickFormatter={(value: number) => formatMmk(value, { withCurrency: false })}
                  tick={{ fill: 'var(--color-muted-text)', fontSize: 14 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value) => formatMmk(Number(value))}
                  contentStyle={{
                    borderRadius: 'var(--radius-ds-md)',
                    borderColor: 'var(--color-border-card)',
                    color: 'var(--color-text-body)',
                  }}
                  labelStyle={{ color: 'var(--color-muted-text)' }}
                />
                <Area
                  isAnimationActive={false}
                  dot={data.length === 1}
                  type="linear"
                  dataKey="sales"
                  name={t('chart.salesLabel')}
                  stroke="var(--color-brand)"
                  strokeWidth={2.5}
                  fill="var(--color-brand)"
                  fillOpacity={0.13}
                  activeDot={{ r: 5, strokeWidth: 2, fill: 'var(--color-surface)' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <EmptyState title={t('chart.emptyTitle')} description={t('chart.emptyDescription')} />
      )}
    </WorkspaceCard>
  )
}
