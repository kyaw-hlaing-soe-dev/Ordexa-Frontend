import { lazy, Suspense, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { DEMO_BUSINESS_ID } from '@/shared/constants/app.constants'
import { PageHeader } from '@/shared/components/common/page-header'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { ErrorState } from '@/shared/components/feedback/error-state'
import type { Language } from '@/shared/types/common.types'
import { Selector } from '../components/selector'
import { PerformanceSummary, ContentComparison } from '../components/performance-summary'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { TopVideos, VideoDetails } from '../components/top-videos'
import { getPerformance } from '../api/performance.api'
import {
  periods,
  metrics,
  sorts,
  type PerformanceData,
  type PeriodState,
} from '../types/performance.types'

const PerformanceChart = lazy(async () => ({
  default: (await import('../components/performance-chart')).PerformanceChart,
}))

interface Props {
  businessId: string
  title: string
  menuButton: ReactNode
  lang: Language
  data?: PerformanceData
}

export function PerformancePage({ businessId, title, menuButton, lang, data }: Props) {
  const { t } = useTranslation('performance')
  const [params, setParams] = useSearchParams()
  const period = periods.find((key) => key === params.get('period')) ?? 'week'
  const metric = metrics.find((key) => key === params.get('metric')) ?? 'views'
  const sort = sorts.find((key) => key === params.get('sort')) ?? 'views'
  const liveQuery = useQuery({
    queryKey: ['businesses', businessId, 'performance', period],
    queryFn: ({ signal }) => getPerformance(businessId, period, signal),
    enabled: !data && businessId !== DEMO_BUSINESS_ID,
    retry: false,
  })
  const account =
    data?.businessId === businessId
      ? data
      : liveQuery.data?.businessId === businessId
        ? liveQuery.data
        : undefined
  const state = account?.periods[period]
  const displayState = liveQuery.isFetching
    ? ({ status: 'loading' } as const)
    : liveQuery.isError
      ? ({ status: 'error', retry: () => void liveQuery.refetch() } as const)
      : state
  const report = state?.status === 'ready' ? state.report : undefined
  const insight = report?.insight
  const evidence = report?.videos.find((video) => video.id === insight?.videoId)
  function update(key: string, value: string) {
    const next = new URLSearchParams(params)
    next.set(key, value)
    setParams(next, { preventScrollReset: true })
  }
  return (
    <>
      <PageHeader
        title={title}
        menuButton={menuButton}
        actions={
          <>
            <span className="type-secondary wrap-anywhere">{account?.account || t('channel')}</span>
            <Selector
              label={t('period')}
              value={period}
              options={periods}
              onChange={(value) => update('period', value)}
            />
          </>
        }
      />
      <div className="p-panel md:p-6">
        <div className="@container mx-auto max-w-6xl space-y-panel">
          {report ? (
            <>
              {account?.verification === 'not_verified' && (
                <p className="rounded-ds-md border border-border-card p-3 type-secondary">
                  {t('unverified')}
                </p>
              )}
              <PerformanceSummary report={report} />
              {insight && (
                <WorkspaceCard contentClassName="space-y-2">
                  <h2 className="type-subsection font-bold">{t('finding')}</h2>
                  <p>{insight.finding[lang]}</p>
                  {insight.action && (
                    <p>
                      <strong className="block">{t('action')}</strong>
                      {insight.action[lang]}
                    </p>
                  )}
                  {evidence && <VideoDetails video={evidence} lang={lang} />}
                </WorkspaceCard>
              )}
              {!!account?.evidence?.length && (
                <WorkspaceCard>
                  <h2 className="type-subsection mb-3 font-bold">{t('evidence')}</h2>
                  <ul className="space-y-2">
                    {account.evidence.map((item, index) => (
                      <li key={`${item.source}-${item.url ?? index}`} className="type-secondary">
                        {item.url ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="underline underline-offset-2"
                          >
                            {item.source}
                          </a>
                        ) : (
                          item.source
                        )}
                        {item.observedAt ? ` · ${item.observedAt}` : ''}
                        {item.note ? ` · ${item.note}` : ''}
                      </li>
                    ))}
                  </ul>
                </WorkspaceCard>
              )}
              {report.daily?.length ? (
                <Suspense fallback={<LoadingState label={t('loading')} />}>
                  <PerformanceChart
                    daily={report.daily}
                    metric={metric}
                    lang={lang}
                    onChange={(value) => update('metric', value)}
                  />
                </Suspense>
              ) : null}
              {report.videos.length > 0 && (
                <TopVideos
                  key={period}
                  videos={report.videos}
                  lang={lang}
                  sort={sort}
                  onChange={(value) => update('sort', value)}
                />
              )}
              <ContentComparison videos={report.videos} />
            </>
          ) : (
            <Status state={displayState} connected={!!account?.account} />
          )}
        </div>
      </div>
    </>
  )
}

function Status({ state, connected }: { state?: PeriodState; connected: boolean }) {
  const { t } = useTranslation('performance')
  if (state?.status === 'error')
    return (
      <ErrorState
        title={t('error')}
        description={t('recover')}
        onRetry={state.retry}
        retryLabel={t('retry')}
      />
    )
  if (state?.status === 'loading')
    return (
      <div role="status" className="grid grid-cols-2 gap-panel @xl:grid-cols-3">
        <span className="sr-only">{t('loading')}</span>
        {metrics.slice(0, 3).map((key) => (
          <WorkspaceCard
            key={key}
            className="first-of-type:col-span-2 @xl:first-of-type:col-span-1"
          >
            <div className="h-16 rounded-ds-md bg-surface-shell motion-safe:animate-pulse" />
          </WorkspaceCard>
        ))}
      </div>
    )
  const title = connected ? (state?.status === 'empty' ? 'empty' : 'missing') : 'offline'
  return (
    <EmptyState
      className="border-solid py-12"
      title={t(title)}
      description={t(connected ? 'choose' : 'help')}
    />
  )
}
