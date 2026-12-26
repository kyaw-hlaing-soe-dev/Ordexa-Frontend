import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import { NotFoundPage } from '@/app/errors/not-found-page'
import { useAppSession } from '@/app/providers/session-context'
import { appConfig } from '@/app/config/app.config'

export function BusinessGuard({ children }: { children: ReactNode }) {
  const { businessId } = useParams()
  const { session, isLoading } = useAppSession()

  if (appConfig.isDemoWorkspace(businessId)) {
    return <>{children}</>
  }

  if (isLoading) {
    return null
  }

  const hasMembership = Boolean(
    businessId && session?.businesses.some((business) => business.id === businessId),
  )

  if (!hasMembership) {
    return <NotFoundPage />
  }

  return <>{children}</>
}
