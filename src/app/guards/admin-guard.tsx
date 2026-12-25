import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { loadAdminIdentity } from '@/app/admin-access'
import { ForbiddenPage } from '@/app/errors/forbidden-page'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { isApiError } from '@/shared/api/api-error'
import { useTranslation } from 'react-i18next'

export function AdminGuard({ children }: { children: ReactNode }) {
  const { t } = useTranslation('admin')
  const query = useQuery({
    queryKey: ['admin', 'live', 'me'],
    queryFn: loadAdminIdentity,
    retry: false,
    staleTime: 30_000,
  })
  if (query.isPending) return <LoadingState label={t('checkingAccess')} />
  if (query.error && isApiError(query.error) && query.error.status === 403) return <ForbiddenPage />
  if (query.isError)
    return (
      <ErrorState
        title={t('liveUnavailable')}
        description={t('accessError')}
        retryLabel={t('retry')}
        onRetry={() => void query.refetch()}
      />
    )
  return <>{children}</>
}
