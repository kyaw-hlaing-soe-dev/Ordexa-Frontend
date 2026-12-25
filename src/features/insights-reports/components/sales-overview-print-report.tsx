import { useTranslation } from 'react-i18next'
import { formatMmk } from '@/shared/lib/currency'
import { formatWorkspaceDate } from '@/shared/lib/date'
import type {
  SalesOverviewChartPoint,
  SalesOverviewMetrics,
  SalesOverviewProduct,
} from '../sales-overview.types'

interface SalesOverviewPrintReportProps {
  rangeLabel: string
  metrics: SalesOverviewMetrics
  chartData: SalesOverviewChartPoint[]
  products: SalesOverviewProduct[]
}

const CHART_WIDTH = 760
const CHART_HEIGHT = 190
const CHART_PADDING = 24

function getChartPoint(index: number, value: number, count: number, maxValue: number) {
  const graphWidth = CHART_WIDTH - CHART_PADDING * 2
  const graphHeight = CHART_HEIGHT - CHART_PADDING * 2
  const x = count <= 1 ? CHART_WIDTH / 2 : CHART_PADDING + (index / (count - 1)) * graphWidth
  const y = CHART_HEIGHT - CHART_PADDING - (value / maxValue) * graphHeight
  return { x, y }
}

export function SalesOverviewPrintReport({
  rangeLabel,
  metrics,
  chartData,
  products,
}: SalesOverviewPrintReportProps) {
  const { t, i18n } = useTranslation('insightsReports')
  const lang = i18n.resolvedLanguage === 'my' ? 'my' : 'en'
  const countLocale = lang === 'my' ? 'my-MM' : 'en-US'
  const maxValue = Math.max(...chartData.map((point) => point.sales), 1)
  const points = chartData.map((point, index) =>
    getChartPoint(index, point.sales, chartData.length, maxValue),
  )
  const line = points.map((point) => `${point.x},${point.y}`).join(' ')
  const area = points.length
    ? `${CHART_PADDING},${CHART_HEIGHT - CHART_PADDING} ${line} ${CHART_WIDTH - CHART_PADDING},${CHART_HEIGHT - CHART_PADDING}`
    : ''
  const labelInterval = Math.max(1, Math.ceil(chartData.length / 7))

  return (
    <>
      <style>{`
        .sales-overview-print-report { display: none; }
        @page { size: A4; margin: 12mm; }
        @media print {
          html, body { background: #fff !important; }
          body * { visibility: hidden !important; }
          .sales-overview-print-report,
          .sales-overview-print-report * { visibility: visible !important; }
          .sales-overview-print-report {
            display: block !important;
            position: absolute;
            inset: 0;
            width: 100%;
            color: #101012;
            background: #fff;
            font-family: Roboto, "Noto Sans Myanmar", Arial, sans-serif;
            font-size: 9pt;
            line-height: 1.45;
          }
          .sales-overview-print-report h1 { margin: 0; font-size: 22pt; line-height: 1.15; }
          .sales-overview-print-report h2 { margin: 0 0 8pt; font-size: 13pt; }
          .sales-overview-print-report p { margin: 0; }
          .sales-overview-print-report .report-header { margin-bottom: 16pt; padding-bottom: 10pt; border-bottom: 1px solid #d8d8dd; }
          .sales-overview-print-report .report-range { margin-top: 5pt; color: #555; }
          .sales-overview-print-report .report-section { margin-top: 14pt; break-inside: avoid; page-break-inside: avoid; }
          .sales-overview-print-report .report-kpis { display: grid; grid-template-columns: 1fr 1fr; gap: 8pt; }
          .sales-overview-print-report .report-card { border: 1px solid #dedee3; border-radius: 6pt; padding: 10pt; }
          .sales-overview-print-report .report-kpi-label { color: #555; font-size: 8pt; }
          .sales-overview-print-report .report-kpi-value { margin-top: 4pt; font-size: 14pt; font-weight: 700; }
          .sales-overview-print-report .report-two-col { display: grid; grid-template-columns: 1.3fr .7fr; gap: 10pt; }
          .sales-overview-print-report .report-product { display: flex; justify-content: space-between; gap: 8pt; padding: 4pt 0; border-bottom: 1px solid #eee; }
          .sales-overview-print-report .report-chart { width: 100%; height: auto; }
          .sales-overview-print-report .report-empty { color: #555; padding: 8pt 0; }
        }
      `}</style>
      <article className="sales-overview-print-report" aria-hidden="true">
        <header className="report-header">
          <h1>{t('title')}</h1>
          <p className="report-range">
            {t('print.selectedRange')}: {rangeLabel}
          </p>
        </header>

        <section className="report-section report-kpis" aria-label={t('metrics.ariaLabel')}>
          <div className="report-card">
            <p className="report-kpi-label">{t('metrics.totalSales')}</p>
            <p className="report-kpi-value">{formatMmk(metrics.totalSales)}</p>
          </div>
          <div className="report-card">
            <p className="report-kpi-label">{t('metrics.totalOrders')}</p>
            <p className="report-kpi-value">{metrics.totalOrders.toLocaleString(countLocale)}</p>
          </div>
          <div className="report-card">
            <p className="report-kpi-label">{t('metrics.averageOrderValue')}</p>
            <p className="report-kpi-value">{formatMmk(metrics.averageOrderValue)}</p>
          </div>
          <div className="report-card">
            <p className="report-kpi-label">{t('metrics.productsSold')}</p>
            <p className="report-kpi-value">{metrics.productsSold.toLocaleString(countLocale)}</p>
          </div>
        </section>

        <section className="report-section report-card">
          <h2>{t('chart.title')}</h2>
          {chartData.length ? (
            <svg
              className="report-chart"
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              role="img"
              aria-label={t('chart.accessibleSummary')}
            >
              {[0, 1, 2, 3].map((lineIndex) => {
                const y = CHART_PADDING + (lineIndex / 3) * (CHART_HEIGHT - CHART_PADDING * 2)
                return (
                  <line
                    key={lineIndex}
                    x1={CHART_PADDING}
                    x2={CHART_WIDTH - CHART_PADDING}
                    y1={y}
                    y2={y}
                    stroke="#dedee3"
                    strokeDasharray="4 5"
                  />
                )
              })}
              <polygon points={area} fill="#5741de" fillOpacity=".1" />
              <polyline points={line} fill="none" stroke="#5741de" strokeWidth="3" />
              {points.map((point, index) => (
                <g key={chartData[index]?.date}>
                  <circle cx={point.x} cy={point.y} r="4" fill="#5741de" />
                  {index % labelInterval === 0 || index === points.length - 1 ? (
                    <text
                      x={point.x}
                      y={CHART_HEIGHT - 4}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#555"
                    >
                      {formatWorkspaceDate(chartData[index]!.date, lang, 'axis')}
                    </text>
                  ) : null}
                </g>
              ))}
            </svg>
          ) : (
            <p className="report-empty">{t('chart.emptyTitle')}</p>
          )}
        </section>

        <section className="report-section report-two-col">
          <div className="report-card">
            <h2>{t('topProducts.title')}</h2>
            {products.length ? (
              products.map((product) => (
                <div className="report-product" key={product.name}>
                  <span>
                    {product.name} · {t('topProducts.quantity', { count: product.quantity })}
                  </span>
                  <strong>{formatMmk(product.sales)}</strong>
                </div>
              ))
            ) : (
              <p className="report-empty">{t('topProducts.empty')}</p>
            )}
          </div>
          <div className="report-card">
            <h2>{t('orderSummary.title')}</h2>
            <p>
              {t('orderSummary.completed')}: {metrics.completedOrders.toLocaleString(countLocale)}
            </p>
            <p>
              {t('orderSummary.pending')}: {metrics.pendingOrders.toLocaleString(countLocale)}
            </p>
            <p>
              {t('orderSummary.cancelled')}: {metrics.cancelledOrders.toLocaleString(countLocale)}
            </p>
          </div>
        </section>
      </article>
    </>
  )
}
