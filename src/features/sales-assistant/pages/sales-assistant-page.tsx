import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { ReactNode } from 'react'
import { DEMO_BUSINESS_ID } from '@/shared/constants/app.constants'
import { PageHeader } from '@/shared/components/common/page-header'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { getTelegramConfiguration, updateTelegramConfiguration } from '../api/sales-assistant.api'

interface Props {
  businessId: string
  title: string
  menuButton?: ReactNode
}

export function SalesAssistantPage({ businessId, title, menuButton }: Props) {
  const { t } = useTranslation('salesAssistant')
  const client = useQueryClient()
  const key = ['businesses', businessId, 'sales-assistant', 'configuration'] as const
  const demo = businessId === DEMO_BUSINESS_ID
  const configuration = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => getTelegramConfiguration(businessId, signal),
    enabled: !demo,
    retry: false,
  })
  const update = useMutation({
    mutationFn: (enabled: boolean) => updateTelegramConfiguration(businessId, enabled),
    onSuccess: (value) => client.setQueryData(key, value),
  })
  const status = demo ? 'demo' : configuration.data?.status

  return (
    <>
      <PageHeader title={title} menuButton={menuButton} actions={null} />
      <div className="p-panel md:p-6">
        <div className="mx-auto max-w-3xl space-y-panel">
          <WorkspaceCard contentClassName="space-y-3">
            <div className="flex items-center gap-3">
              <Send aria-hidden="true" className="size-5" />
              <h2 className="type-subsection font-bold">{t('title')}</h2>
            </div>
            {demo ? (
              <p className="type-secondary">{t('demo')}</p>
            ) : configuration.isPending ? (
              <LoadingState label={t('loading')} />
            ) : configuration.isError ? (
              <ErrorState
                title={t('unavailable')}
                description={t('retryHelp')}
                retryLabel={t('retry')}
                onRetry={() => void configuration.refetch()}
              />
            ) : (
              <>
                <p role="status" className="type-secondary">
                  {status ? t(status) : t('unavailable')}
                </p>
                <p className="type-secondary">{t('providerNotice')}</p>
                {!configuration.data?.credentialsConfigured && (
                  <p className="type-secondary">{t('configureHelp')}</p>
                )}
                {configuration.data?.credentialsConfigured && (
                  <button
                    type="button"
                    className="min-h-control rounded-ds-md border border-border-card px-4 font-medium hover:bg-surface-subtle disabled:opacity-60"
                    disabled={update.isPending || !configuration.data}
                    onClick={() => update.mutate(!configuration.data?.enabled)}
                  >
                    {configuration.data.enabled ? t('disable') : t('enable')}
                  </button>
                )}
                {update.isError && <p role="alert">{t('saveError')}</p>}
              </>
            )}
          </WorkspaceCard>
          <p className="type-secondary">{t('privacy')}</p>
        </div>
      </div>
    </>
  )
}
