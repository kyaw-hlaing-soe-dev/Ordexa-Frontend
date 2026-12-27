import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import type { Language } from '@/shared/types/common.types'
import { AttentionList } from '../components/attention-list'
import { BusinessSummary } from '../components/business-summary'
import { LowStockList } from '../components/low-stock-list'
import { RecentOrders } from '../components/recent-orders'
import { DashboardHeader } from '../components/dashboard-header'
import {
  periods,
  type Period,
  type Summary,
  type Task,
  type StockItem,
  type RecentOrder,
} from '../dashboard.types'

interface DashboardPageProps {
  title: string
  lang: Language
  menuButton: ReactNode
  data?: {
    summaries: Partial<Record<Period, Summary>>
    tasks: Task[]
    stock: StockItem[]
    orders: RecentOrder[]
  }
}

export function DashboardPage({ title, lang, menuButton, data }: DashboardPageProps) {
  const [params, setParams] = useSearchParams()
  const period = periods.find((key) => key === params.get('period')) ?? 'today'
  function changePeriod(value: Period) {
    const next = new URLSearchParams(params)
    if (value === 'today') next.delete('period')
    else next.set('period', value)
    setParams(next)
  }

  return (
    <section aria-label={title}>
      <DashboardHeader
        title={title}
        lang={lang}
        menuButton={menuButton}
        period={period}
        onPeriodChange={changePeriod}
      />
      <div className="p-panel md:p-6">
        <div className="@container mx-auto max-w-6xl space-y-5">
          <BusinessSummary summary={data?.summaries[period]} />
          <div className="grid gap-panel @xl:grid-cols-2">
            <AttentionList tasks={data?.tasks} />
            <LowStockList items={data?.stock} />
          </div>
          <RecentOrders orders={data?.orders} />
        </div>
      </div>
    </section>
  )
}
