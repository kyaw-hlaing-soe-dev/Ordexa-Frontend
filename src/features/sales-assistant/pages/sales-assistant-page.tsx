import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Send, CircleCheck, Copy, ArrowRight, Link2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useState, type ReactNode } from 'react'
import { isDemoWorkspace } from '@/shared/constants/app.constants'
import { PageHeader } from '@/shared/components/common/page-header'
import { StatusBadge } from '@/shared/components/common/status-badge'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Button } from '@/shared/components/ui/button'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { telegramApi } from '@/features/orders'
import {
  checkTelegramBot,
  type BotCheck,
  getTelegramConfiguration,
  updateTelegramConfiguration,
} from '../api/sales-assistant.api'

interface Props {
  businessId: string
  title: string
  menuButton?: ReactNode
  canEdit?: boolean
}

export function SalesAssistantPage(props: Props) {
  return <ShopTelegramPage key={props.businessId} {...props} />
}

function ShopTelegramPage({ businessId: shop, title, menuButton, canEdit = false }: Props) {
  const { t, i18n } = useTranslation('salesAssistant')
  const client = useQueryClient()
  const key = ['businesses', shop, 'sales-assistant', 'configuration'] as const
  const demo = isDemoWorkspace(shop)
  const config = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => getTelegramConfiguration(shop, signal),
    enabled: !demo,
    retry: false,
  })
  const [check, setCheck] = useState<BotCheck>()
  const [checking, setChecking] = useState(false)
  const [copied, setCopied] = useState('')
  const data = config.data
  const api = telegramApi(shop)
  const inbox = useQuery({
    queryKey: ['businesses', shop, 'telegram'],
    queryFn: api.inbox,
    enabled: !demo && !!data,
    retry: false,
    refetchInterval: (q) => (data?.enabled && !q.state.data?.paired ? 5000 : false),
  })
  const shopLink = useMutation({
    mutationFn: async () => {
      const value = await getTelegramConfiguration(shop)
      client.setQueryData(key, value)
      if (!value?.deepLink) throw new Error('Shop link unavailable')
      return value.deepLink
    },
  })
  const pair = useMutation({ mutationFn: api.pair, retry: false })
  const update = useMutation({
    mutationFn: (enabled: boolean) => updateTelegramConfiguration(shop, enabled),
    onSuccess: (value) => {
      client.setQueryData(key, value)
      setCheck(undefined)
      pair.reset()
      shopLink.reset()
      void client.invalidateQueries({ queryKey: ['businesses', shop, 'telegram'] })
    },
  })
  async function verify() {
    setChecking(true)
    setCheck(undefined)
    try {
      const result = await checkTelegramBot(shop)
      setCheck(result)
    } catch {
      setCheck({ state: 'failed' })
    } finally {
      setChecking(false)
    }
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(value)
    } catch {
      setCopied('failed')
    }
  }
  const enabled = !!data?.enabled && !!data.credentialsConfigured
  const paired = enabled && inbox.data?.paired
  const health = check?.state ?? data?.health.state
  const orders = '/businesses/' + encodeURIComponent(shop) + '/orders'

  return (
    <>
      <PageHeader
        title={title}
        menuButton={menuButton}
        actions={
          <StatusBadge
            tone={paired ? 'suite' : enabled ? 'info' : 'neutral'}
            label={t(demo ? 'preview' : paired ? 'paired' : enabled ? 'enabled' : 'setup')}
          />
        }
      />
      <div className="mx-auto grid max-w-6xl items-start gap-5 p-panel md:p-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <WorkspaceCard contentClassName="space-y-5 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-ds-lg border border-[var(--color-suite)]/20 bg-[var(--color-suite-soft)] p-3 text-[var(--color-suite)]">
              <Send aria-hidden size={20} />
            </div>
            <h2 className="type-card font-semibold">{t('connect')}</h2>
          </div>
          {demo ? (
            <p className="type-secondary">{t('demo')}</p>
          ) : config.isPending ? (
            <LoadingState label={t('loading')} />
          ) : config.isError ? (
            <ErrorState
              title={t('integration.error')}
              description={t('retryHelp')}
              retryLabel={t('retry')}
              onRetry={() => void config.refetch()}
            />
          ) : !data ? (
            <p className="type-secondary">{t('integration.empty')}</p>
          ) : (
            <>
              {!data.credentialsConfigured && (
                <div className="space-y-3">
                  <p className="text-sm text-text-body">{t('server')}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      disabled={config.isFetching}
                      onClick={() => {
                        setCheck(undefined)
                        void config.refetch()
                      }}
                    >
                      {t('refresh')}
                    </Button>
                  </div>
                </div>
              )}
              {data.credentialsConfigured && (
                <div className="space-y-3">
                  <p className="type-secondary">{t('integration.healthHelp')}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant={check?.state === 'verified' ? 'outline' : 'default'}
                      disabled={checking}
                      onClick={() => verify()}
                    >
                      {t(checking ? 'checking' : 'verify')}
                    </Button>
                    {canEdit && (
                      <Button
                        variant={enabled ? 'outline' : 'default'}
                        disabled={
                          update.isPending || checking || (!enabled && check?.state !== 'verified')
                        }
                        onClick={() => update.mutate(!enabled)}
                      >
                        {t(enabled ? 'disable' : 'enable')}
                      </Button>
                    )}
                  </div>
                </div>
              )}
              {check && (
                <p
                  role="status"
                  className={
                    check.state === 'verified'
                      ? 'font-medium text-[var(--color-suite-hover)]'
                      : 'font-medium text-danger'
                  }
                >
                  {t(check.state)}{' '}
                  {check.username && (
                    <a
                      className="font-semibold underline underline-offset-4"
                      href={'https://t.me/' + check.username}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      @{check.username}
                    </a>
                  )}
                </p>
              )}
              {update.isError && <ToastBanner kind="error" message={t('saveError')} />}
              {enabled && (
                <div className="space-y-3 border-t border-border-card pt-5">
                  <h3 className="flex items-center gap-2 font-semibold text-text-primary">
                    {paired ? (
                      <CircleCheck className="text-[var(--color-suite)]" size={20} />
                    ) : (
                      <Link2 size={20} className="text-muted-text" />
                    )}
                    {t(paired ? 'paired' : 'link')}
                  </h3>
                  {inbox.isError ? (
                    <Button variant="outline" onClick={() => void inbox.refetch()}>
                      {t('retry')}
                    </Button>
                  ) : paired ? (
                    <Button asChild>
                      <a href={orders}>
                        {t('orders')}
                        <ArrowRight size={16} />
                      </a>
                    </Button>
                  ) : (
                    <>
                      <p className="type-secondary">{t('linkHelp')}</p>
                      <Button
                        disabled={pair.isPending || inbox.isPending}
                        onClick={() => pair.mutate()}
                      >
                        {t(pair.data ? 'renew' : 'pair')}
                      </Button>
                      {pair.data && (
                        <div className="space-y-2 rounded-ds-lg border border-[var(--color-suite)]/25 bg-[var(--color-suite-soft)] p-3.5">
                          <code className="block break-all font-mono text-sm font-semibold text-text-primary select-all">
                            /pair {pair.data.code}
                          </code>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copy('/pair ' + pair.data.code)}
                          >
                            <Copy size={15} />
                            {t(copied === '/pair ' + pair.data.code ? 'copied' : 'copy')}
                          </Button>
                        </div>
                      )}
                      {pair.isError && <ToastBanner kind="error" message={t('saveError')} />}
                    </>
                  )}
                </div>
              )}
              {copied === 'failed' && <ToastBanner kind="error" message={t('copyHelp')} />}
            </>
          )}
        </WorkspaceCard>
        <WorkspaceCard contentClassName="space-y-4 p-4 sm:p-6">
          <h2 className="type-card font-semibold text-text-primary">{t('guide')}</h2>
          <ol className="list-decimal space-y-4 pl-5 marker:font-bold marker:text-[var(--color-suite)] [&>li]:pl-1 [&>li+li]:border-t [&>li+li]:border-border-card [&>li+li]:pt-4">
            <li>{t('integration.openShop')}</li>
            <li>{t('forward')}</li>
            <li>{t('approve')}</li>
          </ol>
        </WorkspaceCard>
        <WorkspaceCard contentClassName="space-y-4 p-4 sm:p-6" className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="type-card font-semibold">{t('integration.title')}</h2>
            <div role="status" aria-live="polite">
              <StatusBadge
                tone={
                  config.isError ||
                  (health && !['verified', 'unavailable', 'polling_starting'].includes(health))
                    ? 'danger'
                    : health === 'verified'
                      ? 'success'
                      : 'neutral'
                }
                label={t(
                  demo
                    ? 'preview'
                    : config.isPending
                      ? 'loading'
                      : config.isError
                        ? 'integration.error'
                        : checking
                          ? 'checking'
                          : health
                            ? health
                            : data
                              ? 'integration.' + data.status
                              : 'integration.empty',
                )}
              />
            </div>
          </div>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="type-secondary">{t('integration.businessId')}</dt>
              <dd className="mt-1 break-all text-sm font-medium">{shop}</dd>
            </div>
            <div>
              <dt className="type-secondary">{t('integration.health')}</dt>
              <dd className="mt-1 break-all text-sm font-medium">
                {data ? t('integration.' + data.health.mode) : '—'}
              </dd>
            </div>
          </dl>
          {!demo && data && (
            <div className="space-y-3">
              <p className="type-secondary">{t('integration.linkHelp')}</p>
              <Button
                disabled={shopLink.isPending || !data.credentialsConfigured || !data.enabled}
                onClick={() => {
                  setCopied('')
                  shopLink.mutate()
                }}
              >
                {t(shopLink.isPending ? 'integration.generating' : 'integration.generate')}
              </Button>
              {shopLink.isSuccess && (
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    className="min-w-0 break-all underline"
                    href={shopLink.data}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {shopLink.data}
                  </a>
                  <Button variant="outline" onClick={() => copy(shopLink.data)}>
                    <Copy size={16} aria-hidden />
                    {t(copied === shopLink.data ? 'copied' : 'copy')}
                  </Button>
                </div>
              )}
              {shopLink.isError && (
                <ToastBanner kind="error" message={t('integration.linkError')} />
              )}
              <p className="type-secondary">
                {t(
                  inbox.isPending
                    ? 'integration.loadingActivity'
                    : inbox.isError
                      ? 'integration.activityError'
                      : paired
                        ? 'paired'
                        : 'integration.notPaired',
                )}
              </p>
              {(check?.pendingUpdates ?? data.health.pendingUpdates) != null && (
                <p className="type-secondary">
                  {t('integration.pendingUpdates', {
                    count: check?.pendingUpdates ?? data.health.pendingUpdates ?? 0,
                  })}
                </p>
              )}
            </div>
          )}
          <div className="space-y-3 border-t border-border-card pt-4">
            <h3 className="font-semibold">{t('integration.activity')}</h3>
            {/* The published API has no webhook receipt or order-sync history endpoint.
                Existing /businesses/:id/telegram supplies pending drafts only; do not
                infer delivery success or recorded orders from these API-backed drafts. */}
            <p className="type-secondary">{t('integration.receiptsUnavailable')}</p>
            {demo ? (
              <p className="type-secondary">{t('demo')}</p>
            ) : config.isPending || (!!data && inbox.isPending) ? (
              <LoadingState label={t('integration.loadingActivity')} />
            ) : config.isError || inbox.isError ? (
              <ErrorState
                title={t('integration.activityError')}
                description={t('retryHelp')}
                retryLabel={t('retry')}
                onRetry={() => {
                  if (config.isError) void config.refetch()
                  else void inbox.refetch()
                }}
              />
            ) : !inbox.data?.drafts.length ? (
              <p className="type-secondary">{t('integration.noDrafts')}</p>
            ) : (
              <ul className="divide-y divide-border-card">
                {[...inbox.data.drafts]
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .slice(0, 10)
                  .map((draft) => (
                    <li
                      key={draft.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="break-all text-sm">{draft.id}</p>
                        <p className="type-secondary">
                          {new Intl.DateTimeFormat(
                            i18n.resolvedLanguage === 'my' ? 'my-MM' : 'en-GB',
                            { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Yangon' },
                          ).format(new Date(draft.createdAt))}
                        </p>
                      </div>
                      <StatusBadge tone="warning" label={t('integration.draft')} />
                    </li>
                  ))}
              </ul>
            )}
            {!demo && data && (
              <Button
                variant="outline"
                disabled={inbox.isFetching}
                onClick={() => void inbox.refetch()}
              >
                {t('integration.refreshActivity')}
              </Button>
            )}
          </div>
        </WorkspaceCard>
      </div>
    </>
  )
}
