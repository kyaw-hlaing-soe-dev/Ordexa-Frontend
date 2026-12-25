import { zodResolver } from '@hookform/resolvers/zod'
import type { ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/shared/components/common/page-header'
import { Button } from '@/shared/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import {
  marketingPlanRequestSchema,
  type MarketingPlanFormValues,
} from '../schemas/marketing-planner.schema'
import { marketingProducts } from '../services/marketing-planner-demo.service'
import type { MarketingPlanRequest } from '../types/marketing-planner.types'

interface MarketingPlanFormProps {
  onBack: () => void
  onGenerate: (request: MarketingPlanRequest) => void
}

export function MarketingPlanForm({ onBack, onGenerate }: MarketingPlanFormProps) {
  const { t, i18n } = useTranslation('marketingPlanner')
  const language = i18n.language === 'my' ? 'my' : 'en'
  const form = useForm<MarketingPlanFormValues, unknown, MarketingPlanRequest>({
    resolver: zodResolver(marketingPlanRequestSchema),
    defaultValues: { goal: 'increase-sales', productId: '', platform: 'both', durationDays: 7 },
  })

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 pb-10">
      <PageHeader
        title={t('createTitle')}
        description={t('createDescription')}
        actions={
          <Button type="button" variant="outline" onClick={onBack}>
            {t('backToPlans')}
          </Button>
        }
      />
      <form
        className="space-y-5 rounded-ds-lg border border-[var(--color-border-card)] bg-[var(--color-surface)] p-panel md:p-6"
        onSubmit={form.handleSubmit((values) => onGenerate(values))}
        noValidate
      >
        <Field label={t('goal')} id="planner-goal" error={form.formState.errors.goal?.message}>
          <Controller
            control={form.control}
            name="goal"
            render={({ field, fieldState }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  ref={field.ref}
                  id="planner-goal"
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={fieldState.error ? 'planner-goal-error' : undefined}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="increase-sales">{t('goalIncreaseSales')}</SelectItem>
                  <SelectItem value="promote-new-product">{t('goalPromoteProduct')}</SelectItem>
                  <SelectItem value="clear-old-stock">{t('goalClearStock')}</SelectItem>
                  <SelectItem value="increase-brand-awareness">
                    {t('goalBrandAwareness')}
                  </SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field
          label={t('product')}
          id="planner-product"
          error={form.formState.errors.productId?.message}
        >
          <Controller
            control={form.control}
            name="productId"
            render={({ field, fieldState }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  ref={field.ref}
                  id="planner-product"
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={fieldState.error ? 'planner-product-error' : undefined}
                >
                  <SelectValue placeholder={t('chooseProduct')} />
                </SelectTrigger>
                <SelectContent>
                  {marketingProducts.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name[language]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field
          label={t('platform')}
          id="planner-platform"
          error={form.formState.errors.platform?.message}
        >
          <Controller
            control={form.control}
            name="platform"
            render={({ field, fieldState }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  ref={field.ref}
                  id="planner-platform"
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tiktok">TikTok</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="both">{t('bothPlatforms')}</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field
          label={t('durationLabel')}
          id="planner-duration"
          error={form.formState.errors.durationDays?.message}
        >
          <Controller
            control={form.control}
            name="durationDays"
            render={({ field, fieldState }) => (
              <Select value={String(field.value)} onValueChange={field.onChange}>
                <SelectTrigger
                  ref={field.ref}
                  id="planner-duration"
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[7, 14, 30].map((days) => (
                    <SelectItem key={days} value={String(days)}>
                      {t('duration', { count: days })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <p className="type-secondary">{t('mockGenerationNote')}</p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onBack}>
            {t('cancel')}
          </Button>
          <Button type="submit">{t('generatePlan')}</Button>
        </div>
      </form>
    </div>
  )
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string
  id: string
  error?: string
  children: ReactNode
}) {
  const { t } = useTranslation('marketingPlanner')
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-[var(--color-label)]">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-[var(--color-danger)]">
          {t(error)}
        </p>
      )}
    </div>
  )
}
