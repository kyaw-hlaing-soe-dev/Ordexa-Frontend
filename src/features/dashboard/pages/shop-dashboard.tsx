import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import type { ComponentProps } from 'react'
import { DashboardPage } from './dashboard-page'
import { periods } from '../dashboard.types'
import { readDashboard } from '../api/dashboard.api'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { ErrorState } from '@/shared/components/feedback/error-state'
export function ShopDashboard({
  businessId,
  ...props
}: ComponentProps<typeof DashboardPage> & { businessId: string }) {
  const [search] = useSearchParams()
  const period = periods.find((p) => p === search.get('period')) ?? 'today'
  const query = useQuery({
    queryKey: ['businesses', businessId, 'dashboard', period],
    queryFn: ({ signal }) => readDashboard(businessId, period, signal),
    refetchOnWindowFocus: true,
  })
  if (query.isPending) return <LoadingState label={props.title} />
  if (query.isError)
    return (
      <ErrorState
        title={props.title}
        description={props.lang === 'my' ? 'အချက်အလက် ရယူမရပါ။' : 'Could not load dashboard.'}
        retryLabel={props.lang === 'my' ? 'ပြန်ကြိုးစားမယ်' : 'Retry'}
        onRetry={() => void query.refetch()}
      />
    )
  return (
    <DashboardPage
      {...props}
      data={{ ...query.data, summaries: { [period]: query.data.summary } }}
    />
  )
}
