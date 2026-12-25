import type { ReactNode } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { DEMO_BUSINESS_ID } from '@/shared/constants/app.constants'
import { Notification } from '../components/notification'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { AnalystHeader } from '../components/analyst-header'
import { Button } from '@/shared/components/ui/button'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { useCopy, useLibrary, LibraryContext, useResearch, useReports } from '../hooks/use-analyst'
import type { ShopDefaults } from '../types/analysis.types'
import { AnalysisForm } from '../components/analysis-form'
import { AnalysisProgress } from '../components/analysis-progress'
import { ReportHistory, SavedVideos } from '../components/report-history'
import { AnalysisReportPage } from './analysis-report-page'
import { AnalystHome } from './analyst-home'
import '../analyst.css'

interface Props {
  businessId: string
  shop?: ShopDefaults
}
function Research({ businessId, shop }: Props) {
  const { t } = useCopy()
  const [params, setParams] = useSearchParams()
  const view = params.get('view')
  const active = view === 'result'
  const { start, job, failed } = useResearch(businessId)
  if (active && job?.report) {
    if (!job.report.videos.length && !job.report.references.length) {
      return (
        <EmptyState
          title={t('empty')}
          description={t('emptyHelp')}
          action={
            <Button asChild>
              <Link to="?view=new">{t('start')}</Link>
            </Button>
          }
        />
      )
    }
    return <AnalysisReportPage report={job.report} />
  }
  if (active && !failed && (job || start.isPending))
    return <AnalysisProgress step={job?.step ?? 0} />
  if (active && !failed) return <Navigate replace to="?view=new" />
  const form = (
    <AnalysisForm
      shop={shop}
      focused={view === 'new'}
      initial={active ? start.variables : undefined}
      submit={(input) => {
        setParams({ view: 'result' })
        window.scrollTo(0, 0)
        start.mutate(input)
      }}
    />
  )
  if (view === 'new') return <WorkspaceCard className="mx-auto max-w-xl">{form}</WorkspaceCard>
  if (active && failed)
    return (
      <section className="mx-auto max-w-xl space-y-4">
        <ErrorState
          title={t('failed')}
          description={t('again')}
          retryLabel={t('retry')}
          onRetry={() => start.variables && start.mutate(start.variables)}
        />
        <WorkspaceCard>{form}</WorkspaceCard>
      </section>
    )
  return <AnalystHome>{form}</AnalystHome>
}

function AnalystView(props: Props) {
  const { library } = useReports()
  const { t } = useCopy()
  const [params] = useSearchParams()
  const id = params.get('report')
  if (id) {
    const report = library.reports.find((r) => r.id === id)
    return report ? (
      <AnalysisReportPage report={report} />
    ) : (
      <EmptyState
        title={t('missing')}
        action={
          <Button asChild>
            <Link to="?view=history">{t('history')}</Link>
          </Button>
        }
      />
    )
  }
  switch (params.get('view')) {
    case 'history':
      return <ReportHistory />
    case 'saved':
      return <SavedVideos />
    default:
      return <Research {...props} />
  }
}

function DemoMarketingAnalystPage({ menuButton, ...props }: Props & { menuButton?: ReactNode }) {
  const { query, change } = useLibrary(props.businessId)
  const { t } = useCopy()
  return (
    <>
      <AnalystHeader menuButton={menuButton} />
      <div className="p-panel md:p-6">
        <div className="analyst mx-auto max-w-[1320px] space-y-6 pb-12 [overflow-wrap:anywhere]">
          {query.isPending ? (
            <LoadingState label={t('loading')} />
          ) : query.isError ? (
            <ErrorState
              title={t('storage')}
              description={t('check')}
              retryLabel={t('retry')}
              onRetry={() => void query.refetch()}
            />
          ) : (
            <LibraryContext.Provider value={{ library: query.data, change }}>
              {change.isError && (
                <ErrorState
                  title={t('write')}
                  description={t('check')}
                  retryLabel={t('retry')}
                  onRetry={() => change.variables && change.mutate(change.variables)}
                />
              )}
              <AnalystView {...props} />
              <Notification />
            </LibraryContext.Provider>
          )}
        </div>
      </div>
    </>
  )
}

function ProviderUnavailable({ menuButton }: { menuButton?: ReactNode }) {
  const { t } = useCopy()
  return (
    <>
      <AnalystHeader menuButton={menuButton} />
      <div className="p-panel md:p-6">
        <WorkspaceCard contentClassName="space-y-2">
          <h2 className="type-subsection font-bold">{t('providerUnavailable')}</h2>
          <p className="type-secondary">{t('providerUnavailableHelp')}</p>
        </WorkspaceCard>
      </div>
    </>
  )
}

export function MarketingAnalystPage(props: Props & { menuButton?: ReactNode }) {
  if (props.businessId !== DEMO_BUSINESS_ID)
    return <ProviderUnavailable menuButton={props.menuButton} />
  return <DemoMarketingAnalystPage {...props} />
}
