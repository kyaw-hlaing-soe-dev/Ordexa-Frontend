import { setCommandActor } from '@/shared/api/command'
import { clerkMyanmar } from './clerk-myanmar'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ClerkProvider,
  SignIn,
  SignUp,
  CreateOrganization,
  OrganizationSwitcher,
  UserButton,
  useAuth,
  useClerk,
  TaskChooseOrganization,
} from '@clerk/react'
import { Navigate, useLocation } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { SessionContext } from './session-context'
import { useLanguage } from './language-context'
import { AuthLayout } from '../layouts/auth-layout'
import { clearOrganizationQueries, clearSessionQueries } from '@/shared/api/query-client'
import { authApi, installClerkSession } from '@/features/auth'
import { OnboardingPage } from '@/app/pages/onboarding-page'
import { TrialExpiredPage } from '@/app/pages/trial-expired-page'
import { APP_PATHS } from '@/app/router/paths'
import { getBusinessForOrganization } from './workspace-selection'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { ErrorState } from '@/shared/components/feedback/error-state'

export default function ClerkWorkspace({ children }: { children: ReactNode }) {
  const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
  const { lang } = useLanguage()
  if (!key)
    return (
      <AuthLayout>
        <p role="alert">
          {lang === 'my' ? 'အကောင့်ဝင်ရန် အဆင်သင့်မဖြစ်သေးပါ။' : 'Sign-in is unavailable at the moment.'}
        </p>
      </AuthLayout>
    )
  return (
    <ClerkProvider
      publishableKey={key}
      localization={lang === 'my' ? clerkMyanmar : undefined}
      signInUrl="/login"
      signUpUrl="/register"
      signInFallbackRedirectUrl="/onboarding"
      signUpFallbackRedirectUrl="/onboarding"
      afterSignOutUrl="/"
    >
      <Access>{children}</Access>
    </ClerkProvider>
  )
}
function Access({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, orgId, orgSlug, userId, getToken } = useAuth()
  const { session } = useClerk()
  const { pathname } = useLocation()
  const { lang } = useLanguage()
  const my = lang === 'my'
  const account = userId ? userId + '/' + (orgId ?? '') : ''
  const previousAccount = useRef(account)
  useLayoutEffect(() => {
    if (previousAccount.current !== account) {
      previousAccount.current = account
      if (account) void clearOrganizationQueries(['session', account])
      else void clearSessionQueries()
    }

    setCommandActor(account)
    if (!account) return
    return installClerkSession(() => getToken())
  }, [account, getToken])
  const q = useQuery({
    queryKey: ['session', account],
    enabled: !!isSignedIn,
    queryFn: authApi.sync,
    retry: false,
    refetchOnWindowFocus: true,
  })
  const shop = getBusinessForOrganization(q.data?.businesses ?? [], orgId)
  const trialEndsAt = shop?.trialEndsAt ?? null
  const trialKey = shop && trialEndsAt ? `${shop.id}:${trialEndsAt}` : null
  const [expiredTrialKey, setExpiredTrialKey] = useState<string | null>(null)
  useEffect(() => {
    if (!trialEndsAt || !trialKey) return
    const remaining = Date.parse(trialEndsAt) - Date.now()
    if (remaining <= 0) return
    const timer = window.setTimeout(() => setExpiredTrialKey(trialKey), remaining)
    return () => window.clearTimeout(timer)
  }, [trialEndsAt, trialKey])
  const trialExpired = Boolean(
    trialEndsAt &&
      trialKey &&
      (Date.parse(trialEndsAt) <= Date.now() || expiredTrialKey === trialKey),
  )
  if (!isLoaded) return <LoadingState label="Ordexa" />
  if (session?.status === 'pending' && session.currentTask?.key === 'choose-organization')
    return (
      <AuthLayout>
        <TaskChooseOrganization redirectUrlComplete="/onboarding" />
      </AuthLayout>
    )
  if (!isSignedIn)
    return (
      <AuthLayout>
        {pathname === '/register' ? (
          <SignUp routing="hash" />
        ) : (
          <SignIn routing="hash" />
        )}
      </AuthLayout>
    )
  if (q.isPending) return <LoadingState label="Ordexa" />
  const controls = (
    <div className="flex flex-wrap items-center justify-end gap-4 border-b p-2">
      <OrganizationSwitcher
        hidePersonal
        afterSelectOrganizationUrl="/onboarding"
        afterCreateOrganizationUrl="/onboarding"
      />
      <UserButton />
    </div>
  )
  if (q.isError)
    return (
      <>
        {controls}
        <ErrorState
          title={my ? 'ဆိုင်ကို ဖွင့်မရပါ' : 'Unable to open workspace'}
          description={my ? 'အကောင့်နှင့် ဆိုင်ခွင့်ပြုချက် စစ်ပါ။' : 'Check your account and shop access.'}
          retryLabel={my ? 'ပြန်ကြိုးစားမယ်' : 'Retry'}
          onRetry={() => void q.refetch()}
        />
      </>
    )
  const workspaceControls = (
    <div className="flex flex-wrap items-center justify-end gap-4 border-b p-2">
      {orgId && (
        <OrganizationSwitcher
          hidePersonal
          afterSelectOrganizationUrl="/onboarding"
          afterCreateOrganizationUrl="/onboarding"
        />
      )}
      {trialEndsAt && !trialExpired && <TrialEndsLabel trialEndsAt={trialEndsAt} lang={lang} />}
      <UserButton />
    </div>
  )
  if (!pathname.startsWith('/admin')) {
    if (!orgId) {
      if (pathname !== APP_PATHS.onboarding) return <Navigate replace to={APP_PATHS.onboarding} />
      return (
        <>
          {workspaceControls}
          <AuthLayout>
            <CreateOrganization afterCreateOrganizationUrl={APP_PATHS.onboarding} />
          </AuthLayout>
        </>
      )
    }

    if (!shop) {
      if (pathname !== APP_PATHS.onboarding) return <Navigate replace to={APP_PATHS.onboarding} />
      return (
        <>
          {workspaceControls}
          <OnboardingPage
            organizationName={orgSlug ?? undefined}
            onRetry={() => void q.refetch()}
          />
        </>
      )
    }

    const workspacePath = APP_PATHS.businessModule(shop.id, 'dashboard')
    if (trialExpired && trialEndsAt)
      return (
        <>
          {workspaceControls}
          <TrialExpiredPage trialEndsAt={trialEndsAt} />
        </>
      )
    if (!pathname.startsWith('/businesses/')) return <Navigate replace to={workspacePath} />
    const routeBusinessId = pathname.split('/')[2]
    if (routeBusinessId !== shop.id) return <Navigate replace to={workspacePath} />
  }
  return (
    <SessionContext.Provider
      key={account}
      value={{
        session: q.data,
        isLoading: false,
        activeBusinessId: shop?.id ?? null,
        clearSession: clearSessionQueries,
        switchBusiness: async () => {
          location.assign('/onboarding')
        },
      }}
    >
      {shop ? workspaceControls : controls}
      {children}
    </SessionContext.Provider>
  )
}

function TrialEndsLabel({ trialEndsAt, lang }: { trialEndsAt: string; lang: string }) {
  const { t } = useTranslation('auth')
  const date = new Intl.DateTimeFormat(lang === 'my' ? 'my-MM' : 'en', {
    dateStyle: 'medium',
    timeZone: 'Asia/Yangon',
  }).format(new Date(trialEndsAt))
  return (
    <span className="text-sm text-[var(--color-muted-text)]">
      {t('trialEndsOn', { date })}
    </span>
  )
}
