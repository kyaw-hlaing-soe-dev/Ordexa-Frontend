import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { DEMO_BUSINESS_ID } from '@/shared/constants/app.constants'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { getSavedMarketingPlans } from '../api/marketing-planner.api'
import { useMarketingPlanner } from '../hooks/use-marketing-planner'
import { createGeneratedMarketingPlan } from '../services/marketing-planner-demo.service'
import { ContentCalendar } from '../components/content-calendar'
import { MarketingPlanEditor } from '../components/marketing-plan-editor'
import { MarketingPlanForm } from '../components/marketing-plan-form'
import { PlannerDashboard } from '../components/planner-dashboard'
import type { MarketingPlan, MarketingPlanRequest } from '../types/marketing-planner.types'

interface MarketingPlannerPageProps {
  businessId: string
}

function DemoMarketingPlannerPage({ businessId }: MarketingPlannerPageProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const { t } = useTranslation('marketingPlanner')
  const {
    plans,
    saveDraft,
    updatePlan,
    deletePlan,
    clearPlans,
    confirmSchedule,
    updateContent,
    markPosted,
  } = useMarketingPlanner(businessId)
  const [generatedPlan, setGeneratedPlan] = useState<MarketingPlan | null>(null)
  const view = searchParams.get('view') ?? 'dashboard'
  const planId = searchParams.get('id')
  const selectedPlan = plans.find((plan) => plan.id === planId)

  const go = (nextView: string, params: Record<string, string> = {}) => {
    setSearchParams({ view: nextView, ...params })
  }

  const handleGenerate = (request: MarketingPlanRequest) => {
    setGeneratedPlan(createGeneratedMarketingPlan(businessId, request))
    go('review')
  }

  const handleSave = (plan: MarketingPlan) => {
    if (selectedPlan) {
      updatePlan(plan)
      return
    }
    const saved = saveDraft(plan)
    setGeneratedPlan(null)
    go('plan', { id: saved.id, mode: 'edit' })
  }

  const handleConfirmSchedule = (plan: MarketingPlan) => {
    confirmSchedule(plan)
    go('calendar', { calendarView: 'week' })
  }

  const handleDeletePlan = (planId: string) => {
    deletePlan(planId)
    setGeneratedPlan(null)
    go('dashboard', { filter: 'saved' })
  }

  const handleClearPlans = () => {
    clearPlans()
    setGeneratedPlan(null)
    go('dashboard', { filter: 'saved' })
  }

  if (view === 'create') {
    return (
      <MarketingPlanForm
        onBack={() => go('dashboard', { filter: 'saved' })}
        onGenerate={handleGenerate}
      />
    )
  }

  if (view === 'review') {
    if (!generatedPlan) {
      return (
        <EmptyState
          title={t('generatedPlanMissing')}
          description={t('generateAgainHelp')}
          action={
            <button
              type="button"
              className="text-sm font-medium underline underline-offset-4"
              onClick={() => go('create')}
            >
              {t('createPlan')}
            </button>
          }
        />
      )
    }
    return (
      <MarketingPlanEditor
        key={generatedPlan.id}
        plan={generatedPlan}
        editable
        isSaved={false}
        onBack={() => go('dashboard', { filter: 'saved' })}
        onSave={handleSave}
      />
    )
  }

  if (view === 'plan') {
    if (!selectedPlan) {
      return (
        <EmptyState
          title={t('planUnavailable')}
          description={t('planUnavailableHelp')}
          action={
            <button
              type="button"
              className="text-sm font-medium underline underline-offset-4"
              onClick={() => go('dashboard', { filter: 'saved' })}
            >
              {t('backToPlans')}
            </button>
          }
        />
      )
    }
    const editable = searchParams.get('mode') === 'edit'
    return (
      <MarketingPlanEditor
        key={`${selectedPlan.id}-${searchParams.get('mode') ?? 'view'}`}
        plan={selectedPlan}
        editable={editable}
        isSaved
        onBack={() => go('dashboard', { filter: 'saved' })}
        onEdit={() => go('plan', { id: selectedPlan.id, mode: 'edit' })}
        onSave={handleSave}
        onDeletePlan={() => handleDeletePlan(selectedPlan.id)}
        onConfirmSchedule={selectedPlan.status === 'draft' ? handleConfirmSchedule : undefined}
        onOpenCalendar={() => go('calendar', { calendarView: 'week' })}
      />
    )
  }

  if (view === 'calendar') {
    return (
      <ContentCalendar
        plans={plans}
        onBack={() => go('dashboard', { filter: 'saved' })}
        onOpenPlan={(id) => go('plan', { id, mode: 'view' })}
        onUpdateContent={(id, contentId, update) => {
          updateContent(id, contentId, update)
        }}
        onMarkPosted={(id, contentId) => {
          markPosted(id, contentId)
        }}
      />
    )
  }

  return (
    <PlannerDashboard
      plans={plans}
      onDeletePlan={handleDeletePlan}
      onClearPlans={handleClearPlans}
    />
  )
}

function LiveMarketingPlannerPage({ businessId }: MarketingPlannerPageProps) {
  const { t } = useTranslation('marketingPlanner')
  const plans = useQuery({
    queryKey: ['businesses', businessId, 'marketing-planner', 'plans'],
    queryFn: ({ signal }) => getSavedMarketingPlans(businessId, signal),
    retry: false,
  })

  return (
    <div className="p-panel md:p-6">
      <div className="mx-auto max-w-4xl space-y-panel">
        <WorkspaceCard contentClassName="space-y-2">
          <h1 className="type-page">{t('title')}</h1>
          <p className="type-secondary">{t('liveUnavailableHelp')}</p>
        </WorkspaceCard>
        {plans.isPending ? (
          <LoadingState label={t('loading')} />
        ) : plans.isError ? (
          <ErrorState
            title={t('storage')}
            description={t('check')}
            retryLabel={t('retry')}
            onRetry={() => void plans.refetch()}
          />
        ) : plans.data.length === 0 ? (
          <EmptyState title={t('noPlans')} description={t('liveUnavailable')} />
        ) : (
          <section aria-label={t('savedPlans')} className="space-y-3">
            {plans.data.map((plan) => (
              <WorkspaceCard
                key={plan.id}
                contentClassName="flex items-center justify-between gap-4"
              >
                <h2 className="type-card font-semibold">{plan.title}</h2>
                <span className="type-secondary">{t(plan.status.toLowerCase())}</span>
              </WorkspaceCard>
            ))}
            <p className="type-secondary">{t('savedReadOnly')}</p>
          </section>
        )}
      </div>
    </div>
  )
}

export function MarketingPlannerPage(props: MarketingPlannerPageProps) {
  return props.businessId === DEMO_BUSINESS_ID ? (
    <DemoMarketingPlannerPage {...props} />
  ) : (
    <LiveMarketingPlannerPage {...props} />
  )
}
