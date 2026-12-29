import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Banknote, Download, Info, Receipt, RefreshCw, RotateCcw, ShoppingBag } from 'lucide-react'
import { PageHeader } from '@/shared/components/common/page-header'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { StatCard } from '@/shared/components/common/stat-card'
import { SearchInput } from '@/shared/components/common/search-input'
import { DataTable, Pagination, TableToolbar } from '@/shared/components/data-table/data-table'
import { Button } from '@/shared/components/ui/button'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingSkeleton } from '@/shared/components/feedback/loading-skeleton'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { SalesDateRangeFilter } from '../components/sales-date-range-filter'
import { PeriodComparison } from '../components/period-comparison'
import { SalesTrendChart } from '../components/sales-trend-chart'
import { useSalesDateRange } from '../hooks/use-sales-date-range'
import { resolveSalesDateBounds } from '../sales-overview-date'
import { fetchSales, type SalesReport, type Filter } from '../api/sales'
import {
  money,
  localTime,
  metrics,
  labels,
  reportRows,
  saveReport,
  type Translate,
} from '../sales-files'

export function LiveSales({ shop, menuButton }: { shop: string; menuButton: ReactNode }) {
  const { t, i18n } = useTranslation('insightsReports')
  const l: Translate = (en, my) => (i18n.language.startsWith('my') ? my : en)
  const { dateRange, setPreset, setCustomDate } = useSalesDateRange()
  const bounds = resolveSalesDateBounds(dateRange)
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const [page, setPage] = useState(1)
  const filter = { from: bounds?.startDate ?? '', to: bounds?.endDate ?? '', search }
  const valid =
    !!bounds &&
    filter.from >= '1900-01-01' &&
    Date.parse(filter.to) - Date.parse(filter.from) <= 366 * 86400000
  const report = useQuery({
    queryKey: ['businesses', shop, 'sales-overview', filter, page],
    queryFn: ({ signal }) => fetchSales(shop, filter, page, signal),
    enabled: valid,
    retry: false,
  })
  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description')}
        menuButton={menuButton}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {valid && report.data && !report.isError && (
              <Exports key={JSON.stringify([shop, filter])} shop={shop} filter={filter} l={l} />
            )}
            <Button
              variant="outline"
              size="sm"
              disabled={!valid || report.isFetching}
              onClick={() => report.refetch()}
            >
              <RefreshCw
                size={15}
                className={report.isFetching ? 'motion-safe:animate-spin' : ''}
                aria-hidden="true"
              />
              {l('Refresh', 'ပြန်ဖွင့်ရန်')}
            </Button>
          </div>
        }
      />
      <div className="p-panel md:p-6">
        <div className="@container mx-auto max-w-6xl space-y-5">
          <SalesDateRangeFilter
            dateRange={dateRange}
            onPresetChange={(v) => {
              setPage(1)
              setPreset(v)
            }}
            onCustomDateChange={(k, v) => {
              setPage(1)
              setCustomDate(k, v)
            }}
            actions={null}
          />
          {bounds && !valid && (
            <ToastBanner
              kind="error"
              message={l('Choose a range of up to one year.', 'တစ်နှစ်အတွင်း ရွေးပါ။')}
            />
          )}
          {valid &&
            (report.isError ? (
              <ErrorState
                title={l('Unable to load sales', 'အရောင်းစာရင်း မရပါ')}
                description={l(
                  'Unable to load sales. Check your access and retry.',
                  'အရောင်းစာရင်း မရပါ။ ထပ်ကြိုးစားပါ။',
                )}
                retryLabel={l('Retry', 'ထပ်ကြိုးစားရန်')}
                onRetry={() => void report.refetch()}
              />
            ) : report.data ? (
              <Results
                shop={shop}
                report={report.data}
                page={page}
                setPage={setPage}
                filter={filter}
                search={search}
                draft={draft}
                setDraft={setDraft}
                onSearch={() => {
                  setPage(1)
                  setSearch(draft.trim())
                }}
                onClearSearch={() => {
                  setDraft('')
                  setSearch('')
                  setPage(1)
                }}
                l={l}
              />
            ) : (
              <LoadingSkeleton rows={6} />
            ))}
        </div>
      </div>
    </>
  )
}

function Exports({ shop, filter, l }: { shop: string; filter: Filter; l: Translate }) {
  const [state, set] = useState('idle')
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  async function run(kind: 'csv' | 'excel' | 'print') {
    const job = new AbortController()
    controller.current = job
    set('loading')
    try {
      const full = await fetchSales(shop, filter, undefined, job.signal)
      if (job.signal.aborted) return
      saveReport(reportRows(full, filter, l), kind, filter)
      set('idle')
    } catch {
      if (!job.signal.aborted) set('error')
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {(['csv', 'excel', 'print'] as const).map((kind) => (
        <Button
          key={kind}
          size="sm"
          variant="outline"
          disabled={state === 'loading'}
          onClick={() => run(kind)}
        >
          <Download size={14} aria-hidden="true" />
          {kind === 'print' ? l('Print', 'ပုံနှိပ်ရန်') : kind === 'excel' ? 'Excel' : 'CSV'}
        </Button>
      ))}
      {state === 'error' && (
        <span role="alert" className="text-xs font-medium text-danger">
          {l('Export failed.', 'ထုတ်ယူမရပါ။')}
        </span>
      )}
    </div>
  )
}

const statIcons = [
  <Banknote key="sales" className="size-4" />,
  <ShoppingBag key="orders" className="size-4" />,
  <Receipt key="avg" className="size-4" />,
  <RotateCcw key="refunds" className="size-4" />,
]

function PaymentBreakdownCard({
  report: r,
  fields,
  l,
}: {
  report: SalesReport
  fields: string[][]
  l: Translate
}) {
  const digital = Math.max(0, Number(BigInt(r.digital)))
  const cod = Math.max(0, Number(BigInt(r.cod)))
  const due = Math.max(0, Number(BigInt(r.customerDue) + BigInt(r.courierDue)))
  const sum = Math.max(1, digital + cod + due)
  const pct = (value: number) => Math.round((value / sum) * 100)

  const segments = [
    {
      key: 'digital',
      label: l('Digital', 'ဒစ်ဂျစ်တယ်'),
      value: digital,
      color: 'bg-[var(--color-suite)]',
    },
    { key: 'cod', label: l('COD', 'COD'), value: cod, color: 'bg-brand' },
    { key: 'due', label: l('Due', 'ရရန်'), value: due, color: 'bg-warning' },
  ]

  return (
    <WorkspaceCard contentClassName="flex h-full flex-col gap-4 p-4 sm:p-5">
      <div>
        <h2 className="type-card font-semibold text-text-primary">
          {l('Payments & balances', 'ငွေပေးချေမှုနှင့် လက်ကျန်')}
        </h2>
        <p className="mt-0.5 text-xs text-text-secondary">
          {l(
            'Receipts and refunds use payment dates. Balances reflect delivered orders.',
            'ငွေဝင်၊ ပြန်အမ်းငွေကို ငွေချေရက်အလိုက် ဖော်ပြထားသည်။',
          )}
        </p>
      </div>

      {digital + cod + due > 0 && (
        <div className="space-y-2">
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-shell">
            {segments.map((seg) =>
              seg.value > 0 ? (
                <div
                  key={seg.key}
                  className={`h-full ${seg.color}`}
                  style={{ width: `${Math.max(2, pct(seg.value))}%` }}
                  title={`${seg.label}: ${pct(seg.value)}%`}
                />
              ) : null,
            )}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary">
            {segments.map((seg) => (
              <span key={seg.key} className="inline-flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${seg.color}`} aria-hidden="true" />
                <span>{seg.label}</span>
                <span className="font-semibold tabular-nums text-text-primary">
                  {pct(seg.value)}%
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      <dl className="divide-y divide-border-card">
        {fields.slice(4).map(([key, value], index) => (
          <div key={key} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <dt className="text-sm text-text-secondary">{key}</dt>
            <dd
              className={
                index === 3
                  ? 'text-sm font-bold tabular-nums text-[var(--color-suite-hover)]'
                  : 'text-sm font-semibold tabular-nums text-text-primary'
              }
            >
              {money(value)}
            </dd>
          </div>
        ))}
      </dl>
    </WorkspaceCard>
  )
}

function Results({
  shop,
  report: r,
  page,
  setPage,
  filter,
  search,
  draft,
  setDraft,
  onSearch,
  onClearSearch,
  l,
}: {
  shop: string
  report: SalesReport
  page: number
  setPage: (page: number) => void
  filter: Filter
  search: string
  draft: string
  setDraft: (value: string) => void
  onSearch: () => void
  onClearSearch: () => void
  l: Translate
}) {
  const { t } = useTranslation('insightsReports')
  const fields = metrics(r, l)
  const kinds = labels(l)
  const series = new Map(r.daily.map((d) => [d.date, d.sales]))
  const orders = new Map(r.daily.map((d) => [d.date, d.orders]))
  const points = []
  for (let time = Date.parse(filter.from); time <= Date.parse(filter.to); time += 86400000) {
    const date = new Date(time).toISOString().slice(0, 10)
    points.push({ date, sales: Number(series.get(date) ?? 0) })
  }
  const canChart =
    points.length > 0 && Number.isSafeInteger(points.reduce((sum, p) => sum + Math.abs(p.sales), 0))
  const maxProductSales = Math.max(1, ...r.products.map((p) => Number(BigInt(p.sales))))

  return (
    <>
      {!!r.unknown && (
        <ToastBanner
          kind="warning"
          message={`${l(
            'Incomplete order history. Some payment dates and balances are unavailable.',
            'မှတ်တမ်းမပြည့်စုံ၍ ငွေရက်စွဲနှင့် လက်ကျန်အချို့ မပါဝင်ပါ။',
          )} (${r.unknown})`}
        />
      )}

      <section
        className="metric-strip grid-cols-2 @4xl:grid-cols-4"
        aria-label={t('metrics.ariaLabel')}
      >
        {fields.slice(0, 4).map(([label, value], i) => (
          <StatCard
            key={label}
            label={label}
            icon={statIcons[i]}
            value={i === 1 || value === '—' ? value : money(value)}
          />
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-2 rounded-ds-md border border-border-card bg-surface px-3.5 py-2 text-xs text-text-secondary">
        <Info className="size-3.5 shrink-0 text-[var(--color-suite)]" aria-hidden="true" />
        <span>
          {filter.from} – {filter.to} · Asia/Yangon · MMK ·{' '}
          {l(
            'Delivery fees included. Completed refunds adjust original sales.',
            'ပို့ခပါဝင်ပြီး ပြန်အမ်းငွေကို မူလရောင်းရက်မှ နုတ်ထားသည်။',
          )}
        </span>
        <span className="ml-auto tabular-nums">
          {l('Updated', 'ထုတ်ချိန်')} {localTime(r.generated)}
        </span>
      </div>

      <div className="grid gap-4 @5xl:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)]">
        <div className="min-w-0">
          {!r.orders && (
            <p className="mb-2 text-sm text-text-secondary" role="status">
              {l('No deliveries match these filters.', 'ဤစစ်ထုတ်မှုနှင့် ကိုက်ညီသော ပို့ပြီးအော်ဒါ မရှိပါ။')}
            </p>
          )}
          {canChart ? (
            <SalesTrendChart
              chartData={points}
              orderData={
                r.daily.every((day) => Number.isSafeInteger(day.orders))
                  ? points.map(({ date }) => ({ date, sales: orders.get(date) ?? 0 }))
                  : undefined
              }
            >
              <PeriodComparison
                shop={shop}
                search={filter.search}
                current={r.sales}
                bounds={{ startDate: filter.from, endDate: filter.to }}
              />
            </SalesTrendChart>
          ) : (
            <WorkspaceCard>
              <p role="status" className="type-secondary">
                {l('See the daily table for exact amounts.', 'နေ့စဉ်ဇယားတွင် ပမာဏအတိအကျကြည့်ပါ။')}
              </p>
              <details className="mt-2">
                <summary className="cursor-pointer py-2 text-sm font-medium text-[var(--color-suite-hover)] hover:underline">
                  {l('Daily sales table', 'နေ့စဉ်အရောင်းဇယား')}
                </summary>
                <DataTable
                  label={t('chart.title')}
                  rows={points.map((p) => ({ id: p.date, amount: series.get(p.date) ?? '0' }))}
                  columns={[
                    { label: t('transactions.date'), cell: (d) => d.id },
                    { label: t('chart.salesLabel'), numeric: true, cell: (d) => money(d.amount) },
                  ]}
                />
              </details>
            </WorkspaceCard>
          )}
        </div>
        <PaymentBreakdownCard report={r} fields={fields} l={l} />
      </div>

      {!!r.products.length && (
        <WorkspaceCard contentClassName="p-4 sm:p-5">
          <h2 className="type-card mb-4 font-semibold text-text-primary">
            {t('topProducts.title')}
          </h2>
          <div className="grid gap-4 @3xl:grid-cols-2">
            {r.products.map((p, index) => {
              const share = Math.max(
                4,
                Math.round((Number(BigInt(p.sales)) / maxProductSales) * 100),
              )
              return (
                <div key={p.id} className="space-y-1.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-ds-sm bg-brand-soft text-xs font-semibold tabular-nums text-[var(--color-suite-hover)]">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="wrap-anywhere text-sm font-medium text-text-primary">
                          {p.name}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {p.units} {l('units', 'ခု')}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-text-primary">
                      {money(p.sales)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-shell">
                    <div
                      className="h-full rounded-full bg-[var(--color-suite)]"
                      style={{ width: `${share}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </WorkspaceCard>
      )}

      <WorkspaceCard className="overflow-hidden" contentClassName="p-0 sm:p-0">
        <div className="space-y-3 border-b border-border-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="type-card font-semibold text-text-primary">
              {t('transactions.title')}{' '}
              <span className="ml-1 rounded-ds-sm bg-surface-shell px-2 py-0.5 text-xs font-semibold tabular-nums text-text-secondary">
                {r.count}
              </span>
            </h2>
          </div>
          <TableToolbar>
            <form
              className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                onSearch()
              }}
            >
              <SearchInput
                wrapperClassName="max-w-xs flex-1 basis-44"
                maxLength={100}
                value={draft}
                placeholder={t('transactions.orderId')}
                aria-label={t('transactions.orderId')}
                onChange={(e) => setDraft(e.target.value)}
              />
              <Button size="sm">{l('Search', 'ရှာရန်')}</Button>
              {search && (
                <Button type="button" size="sm" variant="outline" onClick={onClearSearch}>
                  {l('Clear', 'ဖယ်ရန်')} · <span className="max-w-32 truncate">{search}</span>
                </Button>
              )}
            </form>
          </TableToolbar>
        </div>

        <div className="p-4 sm:p-5">
          {r.rows.length ? (
            <div className="space-y-4">
              <DataTable
                rows={r.rows}
                label={t('transactions.title')}
                columns={[
                  {
                    label: t('transactions.orderId'),
                    cell: (x) => (
                      <Link
                        className="font-semibold text-[var(--color-suite-hover)] underline underline-offset-4 hover:text-text-primary"
                        to={'/businesses/' + shop + '/orders?order=' + x.orderId}
                      >
                        {x.number}
                      </Link>
                    ),
                  },
                  { label: t('transactions.date'), cell: (x) => localTime(x.at) },
                  { label: l('Event', 'မှတ်တမ်း'), cell: (x) => kinds[x.kind] },
                  {
                    label: l('Method', 'ငွေချေနည်း'),
                    cell: (x) => (x.method === 'Cash on Delivery' ? 'COD' : x.method),
                  },
                  { label: l('Amount', 'ပမာဏ'), numeric: true, cell: (x) => money(x.amount) },
                ]}
              />
              <Pagination
                page={page}
                pages={Math.ceil(r.count / 25)}
                onChange={setPage}
                previous={l('Previous', 'ရှေ့သို့')}
                next={l('Next', 'နောက်သို့')}
              />
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-text-secondary">
              {l('No transactions match these filters.', 'ကိုက်ညီသော မှတ်တမ်းမရှိပါ။')}
            </p>
          )}
        </div>
      </WorkspaceCard>
    </>
  )
}
