import { CalendarClock, Check, Pencil, Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/common/page-header'
import { ConfirmDialog } from '@/shared/components/feedback/confirm-dialog'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Input } from '@/shared/components/ui/input'
import {
  regenerateMarketingContent,
  regenerateMarketingPlan,
} from '../services/marketing-planner-demo.service'
import type { MarketingPlan } from '../types/marketing-planner.types'
import { MarketingContentCard } from './marketing-content-card'
import { PlannerTextField } from './planner-text-field'

interface MarketingPlanEditorProps {
  plan: MarketingPlan
  editable: boolean
  isSaved: boolean
  onBack: () => void
  onEdit?: () => void
  onSave: (plan: MarketingPlan) => void
  onDeletePlan?: () => void
  onConfirmSchedule?: (plan: MarketingPlan) => void
  onOpenCalendar?: () => void
}

export function MarketingPlanEditor({
  plan: initialPlan,
  editable,
  isSaved,
  onBack,
  onEdit,
  onSave,
  onDeletePlan,
  onConfirmSchedule,
  onOpenCalendar,
}: MarketingPlanEditorProps) {
  const { t, i18n } = useTranslation('marketingPlanner')
  const language = i18n.language === 'my' ? 'my' : 'en'
  const [plan, setPlan] = useState(() => structuredClone(initialPlan))
  const [confirmDelete, setConfirmDelete] = useState(false)

  const updateCopy = (key: 'name' | 'strategy' | 'targetAudience', value: string) => {
    setPlan((current) => ({ ...current, [key]: { ...current[key], [language]: value } }))
  }

  const updateContent = (item: MarketingPlan['content'][number]) => {
    setPlan((current) => ({
      ...current,
      content: current.content.map((content) => (content.id === item.id ? item : content)),
    }))
  }

  const deleteContent = (id: string) => {
    setPlan((current) => ({
      ...current,
      content: current.content.filter((content) => content.id !== id),
    }))
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 pb-10">
      <PageHeader
        title={isSaved ? plan.name[language] : t('generatedTitle')}
        description={t('reviewDescription')}
        titleClassName="xl:whitespace-nowrap"
        contentClassName="!max-w-[1400px]"
        actions={
          <div className="flex flex-wrap gap-2 xl:flex-nowrap">
            <Button
              type="button"
              variant="outline"
              className="shrink-0 whitespace-nowrap [overflow-wrap:normal]"
              onClick={onBack}
            >
              {t('backToPlans')}
            </Button>
            {!editable && onEdit && (
              <Button
                type="button"
                className="shrink-0 whitespace-nowrap [overflow-wrap:normal]"
                onClick={onEdit}
              >
                <Pencil className="size-4" aria-hidden="true" />
                {t('editPlan')}
              </Button>
            )}
            {isSaved && editable && onDeletePlan && (
              <Button
                type="button"
                variant="destructive"
                className="shrink-0 whitespace-nowrap [overflow-wrap:normal]"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                {t('deletePlan')}
              </Button>
            )}
            {plan.status === 'scheduled' && onOpenCalendar && (
              <Button
                type="button"
                variant="outline"
                className="shrink-0 whitespace-nowrap [overflow-wrap:normal]"
                onClick={onOpenCalendar}
              >
                <CalendarClock className="size-4" aria-hidden="true" />
                {t('openCalendar')}
              </Button>
            )}
          </div>
        }
      />

      <Card>
        <CardHeader className="flex-row items-start justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            {editable ? (
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">{t('planName')}</span>
                <Input
                  className="field-control"
                  value={plan.name[language]}
                  onChange={(event) => updateCopy('name', event.target.value)}
                  aria-label={t('planName')}
                />
              </label>
            ) : (
              <CardTitle>{plan.name[language]}</CardTitle>
            )}
            <div className="flex flex-wrap gap-2">
              <Badge variant={plan.status === 'draft' ? 'warning' : 'success'}>
                {t(isSaved ? plan.status : 'unsaved')}
              </Badge>
              <Badge variant="neutral">{t(plan.goal)}</Badge>
              <Badge variant="neutral">{t('duration', { count: plan.durationDays })}</Badge>
              <Badge variant="neutral">{t(plan.platform)}</Badge>
            </div>
            <p className="type-secondary">
              {t('product')}: {plan.productName[language]}
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <PlannerTextField
            id="plan-strategy"
            label={t('strategy')}
            value={plan.strategy[language]}
            editable={editable}
            onChange={(value) => updateCopy('strategy', value)}
          />
          <PlannerTextField
            id="plan-audience"
            label={t('targetAudience')}
            value={plan.targetAudience[language]}
            editable={editable}
            onChange={(value) => updateCopy('targetAudience', value)}
          />
          <section className="space-y-2">
            <h2 className="type-subsection">{t('recommendedTypes')}</h2>
            <ul className="flex flex-wrap gap-2">
              {plan.recommendedContentTypes.map((type, index) => (
                <li key={`${index}-${type.en}`}>
                  <Badge variant="neutral">{type[language]}</Badge>
                </li>
              ))}
            </ul>
          </section>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div>
          <h2 className="type-section">{t('contentIdeas')}</h2>
          <p className="mt-1 type-secondary">{t('contentIdeasHelp')}</p>
        </div>
        {plan.content.length === 0 ? (
          <Card>
            <CardContent className="pt-panel type-secondary">{t('noContentItems')}</CardContent>
          </Card>
        ) : null}
        {plan.content.map((item, index) => (
          <MarketingContentCard
            key={item.id}
            item={item}
            index={index}
            language={language}
            deletable={editable}
            isSaved={isSaved}
            onUpdate={updateContent}
            onDelete={() => deleteContent(item.id)}
            onSave={() => onSave(plan)}
          />
        ))}
      </section>

      <div className="sticky bottom-2 z-10 flex flex-col gap-2 rounded-ds-lg border border-[var(--color-border-card)] bg-[var(--color-surface)]/95 p-3 shadow-panel sm:flex-row sm:justify-end">
        {editable && plan.status === 'draft' && (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPlan(regenerateMarketingPlan(plan))}
            >
              {t('regeneratePlan')}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPlan(regenerateMarketingContent(plan))}
            >
              {t('regenerateContent')}
            </Button>
          </>
        )}
        {editable && (
          <Button type="button" onClick={() => onSave(plan)}>
            <Save className="size-4" aria-hidden="true" />
            {t(isSaved ? 'saveChanges' : 'savePlan')}
          </Button>
        )}
        {isSaved && plan.status === 'draft' && onConfirmSchedule && (
          <Button type="button" variant="outline" onClick={() => onConfirmSchedule(plan)}>
            <Check className="size-4" aria-hidden="true" />
            {t('confirmSchedule')}
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t('deletePlanConfirmTitle')}
        description={t('deletePlanConfirmDescription')}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        destructive
        onConfirm={() => {
          onDeletePlan?.()
          setConfirmDelete(false)
        }}
      />
    </div>
  )
}
