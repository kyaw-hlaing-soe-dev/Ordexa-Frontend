import { since, totals } from '../services/metrics'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Badge } from '@/shared/components/ui/badge'
import { features, limitsSchema, type AdminBusiness, type AiUsageLimit } from '../types/admin'
import { useAdmin, useCopy, useFilters } from '../hooks/use-admin'
import {
  Actions,
  Editor,
  Filter,
  List,
  Metrics,
  Period,
  RecordLink,
  Search,
} from '../components/controls'

export function Quotas({
  value,
  submit,
  close,
  live = false,
}: {
  value: AiUsageLimit
  submit: (v: AiUsageLimit) => void
  close: () => void
  live?: boolean
}) {
  const { t } = useCopy()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AiUsageLimit>({ defaultValues: value, resolver: zodResolver(limitsSchema) })
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.stopPropagation()
        void handleSubmit(submit)(e)
      }}
      noValidate
    >
      <label className="flex items-center gap-2">
        <input type="checkbox" {...register('enabled')} />
        {t('enabled')}
      </label>
      {(live ? (['monthly'] as const) : (['monthly', ...features] as const)).map((key) => (
        <label className="block" key={key}>
          {t(key)}
          <Input
            type="number"
            className="mt-1"
            min={0}
            aria-invalid={!!errors[key]}
            {...register(key, { valueAsNumber: true })}
          />
        </label>
      ))}
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="text-danger">
          {t('invalidQuota')}
        </p>
      )}
      <Actions close={close} />
    </form>
  )
}
export function EditLimits({ shop }: { shop: AdminBusiness }) {
  const { t } = useCopy()
  const { data, save, live } = useAdmin()
  return (
    <Editor
      drawer
      title={t('limits')}
      description={shop.name}
      trigger={
        <Button variant="outline" size="sm">
          {t('limits')}
        </Button>
      }
    >
      {(close) => (
        <Quotas
          value={{ ...data.settings.defaults, ...shop.limits }}
          live={live}
          submit={(value) => save({ type: 'limits', id: shop.id, value }, close)}
          close={close}
        />
      )}
    </Editor>
  )
}

export function Usage({ limits = false, shopId }: { limits?: boolean; shopId?: string }) {
  const { data, usage, usageAvailable, usageFeatures, monthlyUsage, usageTruncated } = useAdmin()
  const { t } = useCopy()
  const { get, q } = useFilters()
  const shops = data.shops.filter((s) =>
    shopId ? s.id === shopId : s.name.toLowerCase().includes(q),
  )
  const start = since(limits ? 'month' : get('period'))
  const ids = new Set(shops.map((s) => s.id))
  const records = usage.filter(
    (r) =>
      ids.has(r.shop) &&
      r.day >= start &&
      (limits || !get('feature') || r.feature === get('feature')),
  )
  const rows = shops.map((shop) => {
    const metrics = totals(records.filter((r) => r.shop === shop.id))
    return {
      ...shop,
      ...metrics,
      requests: limits && monthlyUsage ? (monthlyUsage[shop.id] ?? 0) : metrics.requests,
      limit: shop.limits ?? data.settings.defaults,
    }
  })
  const all = totals(records)
  const chart = usageFeatures
    .filter((f) => !get('feature') || get('feature') === f)
    .map((f) => ({ f, n: totals(records.filter((r) => r.feature === f)).requests }))
  const max = Math.max(1, ...chart.map((r) => r.n))
  if (!usageAvailable)
    return (
      <p role="status" className="rounded-ds-md border p-4 type-secondary">
        {t('usageUnavailable')}
      </p>
    )
  if (limits)
    return (
      <div className="space-y-4">
        <Search />
        <List
          label="ai-limits"
          rows={rows}
          columns={[
            { label: t('business'), cell: (s) => <RecordLink row={s} kind="businesses" /> },
            { label: t('month'), cell: (s) => s.requests },
            { label: t('monthly'), cell: (s) => s.limit.monthly },
            {
              label: t('status'),
              cell: (s) =>
                !s.limit.enabled || s.limit.monthly <= 0 ? (
                  <Badge>{t('off')}</Badge>
                ) : s.requests >= s.limit.monthly ? (
                  <Badge variant="danger">{t('reached')}</Badge>
                ) : s.requests >= s.limit.monthly * 0.8 ? (
                  <Badge variant="warning">{t('near')}</Badge>
                ) : (
                  <Badge variant="success">{t('normal')}</Badge>
                ),
            },
            { label: t('manage'), cell: (s) => <EditLimits shop={s} /> },
          ]}
        />
      </div>
    )
  return (
    <div className="space-y-5">
      {usageTruncated && (
        <p role="status" className="type-secondary">
          {t('usageTruncated')}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {!shopId && <Search />}
        <Filter name="feature" options={usageFeatures} />
        <Period />
      </div>
      <Metrics
        items={[
          ['requests', all.requests],
          ['input', all.input],
          ['output', all.output],
          ['cost', all.cost],
        ]}
      />
      <div className="space-y-3 rounded-ds-lg border bg-surface p-panel shadow-panel">
        <h2 className="type-subsection">{t('byFeature')}</h2>
        {chart.map(({ f, n }) => (
          <div
            key={f}
            className="grid grid-cols-[minmax(0,1fr)_minmax(2rem,2fr)_auto] items-center gap-3 text-sm"
          >
            <span>
              {t(f)} {!data.settings[f] && <Badge>{t('off')}</Badge>}
            </span>
            <div className="rounded-full bg-surface-shell">
              <div
                className="h-2 rounded-full bg-[var(--color-suite)]"
                style={{ width: (n / max) * 100 + '%' }}
              />
            </div>
            <span>{n}</span>
          </div>
        ))}
      </div>
      <List
        label="ai-usage"
        rows={rows}
        columns={[
          { label: t('business'), cell: (s) => <RecordLink row={s} kind="businesses" /> },
          { label: t('requests'), cell: (s) => s.requests },
          { label: t('input'), cell: (s) => s.input ?? '—' },
          { label: t('output'), cell: (s) => s.output ?? '—' },
          { label: t('failed'), cell: (s) => s.failed },
          { label: t('cost'), cell: (s) => s.cost },
        ]}
      />
    </div>
  )
}
