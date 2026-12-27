import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '@/shared/components/common/page-header'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { StatCard } from '@/shared/components/common/stat-card'
import { DataTable, Pagination, TableToolbar } from '@/shared/components/data-table/data-table'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { SalesDateRangeFilter } from '../components/sales-date-range-filter'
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
        menuButton={menuButton}
        actions={
          <Button
            variant="outline"
            disabled={!valid || report.isFetching}
            onClick={() => report.refetch()}
          >
            {l('Refresh', 'ပြန်ဖွင့်ရန်')}
          </Button>
        }
      />
      <div className="p-panel md:p-6">
        <div className="@container mx-auto max-w-6xl space-y-panel">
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
          <TableToolbar>
            <form
              className="flex min-w-0 flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                setPage(1)
                setSearch(draft.trim())
              }}
            >
              <Input
                className="min-w-0 flex-1 basis-44 bg-white"
                type="search"
                maxLength={100}
                value={draft}
                placeholder={t('transactions.orderId')}
                aria-label={t('transactions.orderId')}
                onChange={(e) => setDraft(e.target.value)}
              />
              <Button>{l('Search', 'ရှာရန်')}</Button>
              {search && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDraft('')
                    setSearch('')
                    setPage(1)
                  }}
                >
                  {l('Clear', 'ဖယ်ရန်')} · <span className="max-w-32 truncate">{search}</span>
                </Button>
              )}
            </form>
            {valid && report.data && !report.isError && (
              <Exports key={JSON.stringify([shop, filter])} shop={shop} filter={filter} l={l} />
            )}
          </TableToolbar>
          {bounds && !valid && (
            <p role="alert">{l('Choose a range of up to one year.', 'တစ်နှစ်အတွင်း ရွေးပါ။')}</p>
          )}
          {valid &&
            (report.isError ? (
              <WorkspaceCard>
                <p role="alert">
                  {l(
                    'Unable to load sales. Check your access and retry.',
                    'အရောင်းစာရင်း မရပါ။ ထပ်ကြိုးစားပါ။',
                  )}
                </p>
                <Button onClick={() => report.refetch()}>{l('Retry', 'ထပ်ကြိုးစားရန်')}</Button>
              </WorkspaceCard>
            ) : report.data ? (
              <Results
                shop={shop}
                report={report.data}
                page={page}
                setPage={setPage}
                filter={filter}
                l={l}
              />
            ) : (
              <p role="status">{l('Loading sales…', 'ခဏစောင့်ပါ…')}</p>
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
    <div className="flex flex-wrap items-center gap-2">
      {(['csv', 'excel', 'print'] as const).map((kind) => (
        <Button
          key={kind}
          size="sm"
          variant="outline"
          disabled={state === 'loading'}
          onClick={() => run(kind)}
        >
          {kind === 'print' ? l('Print', 'ပုံနှိပ်ရန်') : kind === 'excel' ? 'Excel' : 'CSV'}
        </Button>
      ))}
      {state === 'error' && (
        <span role="alert">{l('Export failed. Please retry.', 'ထုတ်ယူမရပါ။ ထပ်ကြိုးစားပါ။')}</span>
      )}
    </div>
  )
}
function Results({
  shop,
  report: r,
  page,
  setPage,
  filter,
  l,
}: {
  shop: string
  report: SalesReport
  page: number
  setPage: (page: number) => void
  filter: Filter
  l: Translate
}) {
  const { t } = useTranslation('insightsReports')
  const fields = metrics(r, l)
  const kinds = labels(l)
  const series = new Map(r.daily.map((d) => [d.date, d.sales]))
  const points = []
  for (let time = Date.parse(filter.from); time <= Date.parse(filter.to); time += 86400000) {
    const date = new Date(time).toISOString().slice(0, 10)
    points.push({ date, sales: Number(series.get(date) ?? 0) })
  }
  const canChart =
    points.length > 0 && Number.isSafeInteger(points.reduce((sum, p) => sum + Math.abs(p.sales), 0))
  return (
    <>
      <p className="type-secondary">
        {filter.from} – {filter.to} · {l('Generated', 'ထုတ်ချိန်')} {localTime(r.generated)} ·
        Asia/Yangon
      </p>
      {!!r.unknown && (
        <p role="status" className="border-l-4 border-black p-3">
          {l(
            'Incomplete order history. Some payment dates and balances are unavailable.',
            'မှတ်တမ်းမပြည့်စုံ၍ ငွေရက်စွဲနှင့် လက်ကျန်အချို့ မပါဝင်ပါ။',
          )}{' '}
          ({r.unknown})
        </p>
      )}
      <section
        className="grid grid-cols-2 gap-3 @5xl:grid-cols-4"
        aria-label={t('metrics.ariaLabel')}
      >
        {fields.slice(0, 4).map(([label, value], i) => (
          <StatCard
            key={label}
            label={label}
            value={i === 1 || value === '—' ? value : money(value)}
          />
        ))}
      </section>
      <p className="type-secondary">
        {l(
          'Sales use the delivery date and include delivery fees. Completed refunds revise the original sale.',
          'ပို့ပြီးရက်အလိုက် အရောင်းတွင် ပို့ခပါဝင်ပြီး ပြန်အမ်းငွေကို မူလရောင်းရက်မှ နုတ်ထားသည်။',
        )}
      </p>
      <div className="grid gap-panel @5xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          {!r.orders && (
            <p className="mb-2 type-secondary" role="status">
              {l('No deliveries match these filters.', 'ဤစစ်ထုတ်မှုနှင့် ကိုက်ညီသော ပို့ပြီးအော်ဒါ မရှိပါ။')}
            </p>
          )}
          {canChart ? (
            <SalesTrendChart chartData={points} />
          ) : (
            <p role="status">
              {l('See the daily table for exact amounts.', 'နေ့စဉ်ဇယားတွင် ပမာဏအတိအကျကြည့်ပါ။')}
            </p>
          )}
          {!canChart && (
            <details className="mt-2">
              <summary className="cursor-pointer py-2 font-medium">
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
          )}
        </div>
        <WorkspaceCard contentClassName="space-y-3">
          <h2 className="type-card font-semibold">
            {l('Payments and balances', 'ငွေပေးချေမှုနှင့် လက်ကျန်')}
          </h2>
          <dl>
            {fields.slice(4).map(([key, value], index) => (
              <div
                key={key}
                className="flex flex-wrap justify-between gap-2 border-b py-3 last:border-0"
              >
                <dt>{key}</dt>
                <dd className={index === 3 ? 'font-bold tabular-nums' : 'font-medium tabular-nums'}>
                  {money(value)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="type-secondary">
            {l(
              'Receipts and refunds use payment dates. Balances cover delivered orders at period end.',
              'ငွေဝင်၊ ပြန်အမ်းငွေကို ငွေချေရက်အလိုက် ဖော်ပြထားသည်။ လက်ကျန်သည် ကာလကုန် ပို့ပြီးအော်ဒါများအတွက် ဖြစ်သည်။',
            )}
          </p>
        </WorkspaceCard>
      </div>
      {!!r.products.length && (
        <section className="space-y-3">
          <h2 className="type-card font-semibold">{t('topProducts.title')}</h2>
          <DataTable
            label={t('topProducts.title')}
            rows={r.products}
            columns={[
              { label: t('transactions.items'), cell: (p) => p.name },
              { label: l('Units', 'အရေအတွက်'), numeric: true, cell: (p) => p.units },
              {
                label: l('Product sales', 'ပစ္စည်းရောင်းရငွေ'),
                numeric: true,
                cell: (p) => money(p.sales),
              },
            ]}
          />
        </section>
      )}
      <section className="space-y-3">
        <h2 className="type-card font-semibold">
          {t('transactions.title')} · {r.count}
        </h2>
        {r.rows.length ? (
          <DataTable
            rows={r.rows}
            label={t('transactions.title')}
            columns={[
              {
                label: t('transactions.orderId'),
                cell: (x) => (
                  <Link
                    className="font-medium underline underline-offset-4"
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
        ) : (
          <WorkspaceCard>
            {l('No transactions match these filters.', 'ကိုက်ညီသော မှတ်တမ်းမရှိပါ။')}
          </WorkspaceCard>
        )}
        <Pagination
          page={page}
          pages={Math.ceil(r.count / 25)}
          onChange={setPage}
          previous={l('Previous', 'ရှေ့သို့')}
          next={l('Next', 'နောက်သို့')}
        />
      </section>
    </>
  )
}
