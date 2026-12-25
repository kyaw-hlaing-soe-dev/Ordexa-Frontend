import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAppSession } from '@/app/providers/session-context'
import { APP_PATHS } from '@/app/router/paths'

export function GuestGuard({ children }: { children: ReactNode }) {
  const { session, activeBusinessId } = useAppSession()

  if (session) {
    const target = activeBusinessId
      ? APP_PATHS.businessModule(activeBusinessId, 'dashboard')
      : APP_PATHS.onboarding
    return <Navigate to={target} replace />
  }

  return <>{children}</>
}
