import { lazy, Suspense, useCallback, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { useSession } from '@/features/auth'
import { clearSessionQueries, clearTenantQueries } from '@/shared/api/query-client'
import { appConfig } from '@/app/config/app.config'
import { APP_PATHS } from '@/app/router/paths'
import { SessionContext } from './session-context'

function isPublicOrDemoPath(pathname: string): boolean {
  return (
    pathname === '/' ||
    pathname === APP_PATHS.adminDemo ||
    pathname.startsWith(APP_PATHS.adminDemo + '/') ||
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === APP_PATHS.onboarding ||
    pathname.startsWith(`/businesses/${appConfig.demoBusinessId}/`)
  )
}

const ClerkWorkspace = lazy(() => import('./clerk-workspace'))
export function SessionProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  if (
    import.meta.env.VITE_CLERK_PUBLISHABLE_KEY &&
    (['/login', '/register', '/onboarding'].includes(pathname) ||
      (!isPublicOrDemoPath(pathname) && /^\/(admin|businesses)(\/|$)/.test(pathname)))
  )
    return (
      <Suspense fallback={null}>
        <ClerkWorkspace>{children}</ClerkWorkspace>
      </Suspense>
    )
  return <PublicSession>{children}</PublicSession>
}
function PublicSession({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const shouldFetchSession = !isPublicOrDemoPath(pathname)
  const { data: session = null, isLoading } = useSession(shouldFetchSession)
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null)

  const activeBusinessId = selectedBusinessId ?? session?.businesses[0]?.id ?? null

  const switchBusiness = useCallback(
    async (nextBusinessId: string) => {
      if (activeBusinessId && activeBusinessId !== nextBusinessId) {
        await clearTenantQueries(activeBusinessId)
      }
      setSelectedBusinessId(nextBusinessId)
    },
    [activeBusinessId],
  )

  const clearSession = useCallback(async () => {
    setSelectedBusinessId(null)
    await clearSessionQueries()
  }, [])

  return (
    <SessionContext.Provider
      value={{
        session,
        isLoading: shouldFetchSession ? isLoading : false,
        activeBusinessId,
        switchBusiness,
        clearSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  )
}
