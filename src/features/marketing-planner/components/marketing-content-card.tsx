import { Clock3, Pencil, Save, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Input } from '@/shared/components/ui/input'
import { formatYangonDateTime } from '@/shared/lib/date'
import type { MarketingPlan } from '../types/marketing-planner.types'
import { PlannerTextField } from './planner-text-field'

interface MarketingContentCardProps {
  item: MarketingPlan['content'][number]
  index: number
  language: 'en' | 'my'
  deletable: boolean
  isSaved: boolean
  onUpdate: (item: MarketingPlan['content'][number]) => void
  onDelete: () => void
  onSave: () => void
}

export function MarketingContentCard({
  item,
  index,
  language,
  deletable,
  isSaved,
  onUpdate,
  onDelete,
  onSave,
}: MarketingContentCardProps) {
  const { t } = useTranslation('marketingPlanner')
  const [editing, setEditing] = useState(false)
  const [originalItem, setOriginalItem] = useState(item)

  const updateCopy = (
    key: 'idea' | 'contentType' | 'whyThisPost' | 'caption' | 'callToAction',
    value: string,
  ) => onUpdate({ ...item, [key]: { ...item[key], [language]: value } })

  const updateList = (
    key: 'creationSteps' | 'suggestedStructure' | 'practicalTips',
    value: string,
  ) =>
    onUpdate({
      ...item,
      [key]: value
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, i) => ({ ...item[key][i], [language]: line })),
    })

  const startEditing = () => {
    setOriginalItem(structuredClone(item))
    setEditing(true)
  }

  const cancelEditing = () => {
    onUpdate(originalItem)
    setEditing(false)
  }

  const saveEditing = () => {
    if (isSaved) onSave()
    setEditing(false)
  }

  const formattedDate = Number.isNaN(new Date(item.scheduledAt).getTime())
    ? item.scheduledAt
    : formatYangonDateTime(item.scheduledAt, language)

  return (
    <Card>
      <CardContent className="space-y-4 pt-panel">
        <div className="flex flex-col gap-3 border-b border-[var(--color-border-card)] pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="type-card">{t('contentItem', { count: index + 1 })}</h3>
              <Badge variant="neutral">{t(item.platform)}</Badge>
              <Badge variant={item.status === 'proposed' ? 'warning' : 'success'}>
                {t(item.status)}
              </Badge>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {!editing ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-label={`${t('editContent')} ${index + 1}`}
                onClick={startEditing}
              >
                <Pencil className="size-4" aria-hidden="true" />
                {t('editContent')}
              </Button>
            ) : (
              <>
                <Button type="button" size="sm" variant="outline" onClick={cancelEditing}>
                  {t('cancelEdit')}
                </Button>
                <Button type="button" size="sm" onClick={saveEditing}>
                  <Save className="size-4" aria-hidden="true" />
                  {t('saveContent')}
                </Button>
              </>
            )}
            {deletable && (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                aria-label={`${t('deleteContent')} ${index + 1}`}
                onClick={onDelete}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                {t('deleteContent')}
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <DetailSection title={t('contentIdea')}>
            <PlannerTextField
              label={t('contentIdea')}
              value={item.idea[language]}
              editable={editing}
              showLabel={false}
              displayStyle="plain"
              inputClassName="min-h-16 text-sm"
              ariaLabel={`${t('contentIdea')} ${index + 1}`}
              onChange={(value) => updateCopy('idea', value)}
            />
          </DetailSection>
          <DetailSection title={t('contentType')}>
            <PlannerTextField
              label={t('contentType')}
              value={item.contentType[language]}
              editable={editing}
              showLabel={false}
              displayStyle="plain"
              inputClassName="min-h-16 text-sm"
              ariaLabel={`${t('contentType')} ${index + 1}`}
              onChange={(value) => updateCopy('contentType', value)}
            />
          </DetailSection>
          <DetailSection title={t('whyThisPost')}>
            <PlannerTextField
              label={t('whyThisPost')}
              value={item.whyThisPost[language]}
              editable={editing}
              showLabel={false}
              displayStyle="plain"
              inputClassName="min-h-16 text-sm"
              ariaLabel={`${t('whyThisPost')} ${index + 1}`}
              onChange={(value) => updateCopy('whyThisPost', value)}
            />
          </DetailSection>
          <DetailSection title={t('howToCreate')}>
            <EditableList
              ariaLabel={`${t('howToCreate')} ${index + 1}`}
              value={item.creationSteps.map((step) => step[language])}
              editable={editing}
              onChange={(value) => updateList('creationSteps', value)}
            />
          </DetailSection>
          <DetailSection title={t('suggestedStructure')}>
            <EditableList
              ariaLabel={`${t('suggestedStructure')} ${index + 1}`}
              value={item.suggestedStructure.map((step) => step[language])}
              editable={editing}
              onChange={(value) => updateList('suggestedStructure', value)}
            />
          </DetailSection>
          <DetailSection title={t('practicalTips')}>
            <EditableList
              ariaLabel={`${t('practicalTips')} ${index + 1}`}
              value={item.practicalTips.map((tip) => tip[language])}
              editable={editing}
              onChange={(value) => updateList('practicalTips', value)}
            />
          </DetailSection>
          <DetailSection title={t('caption')}>
            <PlannerTextField
              label={t('caption')}
              value={item.caption[language]}
              editable={editing}
              showLabel={false}
              displayStyle="plain"
              inputClassName="min-h-16 text-sm"
              ariaLabel={`${t('caption')} ${index + 1}`}
              onChange={(value) => updateCopy('caption', value)}
            />
          </DetailSection>
          <DetailSection title={t('hashtags')}>
            {editing ? (
              <Input
                className="h-10"
                value={item.hashtags.join(' ')}
                onChange={(event) =>
                  onUpdate({
                    ...item,
                    hashtags: event.target.value.split(/\s+/).filter(Boolean),
                  })
                }
                aria-label={`${t('hashtags')} ${index + 1}`}
              />
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {item.hashtags.map((hashtag) => (
                  <Badge key={hashtag} variant="neutral">
                    {hashtag}
                  </Badge>
                ))}
              </div>
            )}
          </DetailSection>
          <DetailSection title={t('callToAction')}>
            <PlannerTextField
              label={t('callToAction')}
              value={item.callToAction[language]}
              editable={editing}
              showLabel={false}
              displayStyle="plain"
              inputClassName="min-h-16 text-sm"
              ariaLabel={`${t('callToAction')} ${index + 1}`}
              onChange={(value) => updateCopy('callToAction', value)}
            />
          </DetailSection>
          <DetailSection title={t('suggestedPostingTime')}>
            {editing ? (
              <Input
                className="h-10"
                type="datetime-local"
                value={item.scheduledAt}
                onChange={(event) => onUpdate({ ...item, scheduledAt: event.target.value })}
                aria-label={`${t('postingDateTime')} ${index + 1}`}
              />
            ) : (
              <p className="flex items-center gap-2 text-sm leading-relaxed">
                <Clock3
                  className="size-4 shrink-0 text-[var(--color-muted-text)]"
                  aria-hidden="true"
                />
                <time dateTime={item.scheduledAt}>{formattedDate}</time>
              </p>
            )}
          </DetailSection>
        </div>
      </CardContent>
    </Card>
  )
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface-shell)] p-3">
      <h4 className="mb-2 text-sm font-semibold">{title}</h4>
      {children}
    </section>
  )
}

function EditableList({
  ariaLabel,
  value,
  editable,
  onChange,
}: {
  ariaLabel: string
  value: string[]
  editable: boolean
  onChange: (value: string) => void
}) {
  return editable ? (
    <textarea
      className="field-control min-h-20 resize-y text-sm"
      value={value.join('\n')}
      onChange={(event) => onChange(event.target.value)}
      aria-label={ariaLabel}
    />
  ) : (
    <ol className="space-y-1.5 text-sm leading-relaxed">
      {value.map((line, index) => (
        <li key={`${index}-${line}`} className="flex gap-2">
          <span className="font-semibold text-[var(--color-muted-text)]">{index + 1}.</span>
          <span>{line}</span>
        </li>
      ))}
    </ol>
  )
}
