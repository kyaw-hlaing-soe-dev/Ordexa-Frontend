import { setCommandActor } from '@/shared/api/command'
import { clerkMyanmar } from './clerk-myanmar'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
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
import { Link, Navigate, useLocation } from 'react-router'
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
        <section className="w-full max-w-md rounded-ds-lg border bg-surface p-6 shadow-panel">
          <h1 className="type-section mb-3">{lang === 'my' ? 'အကောင့်ဝင်ရန်' : 'Sign in'}</h1>
          <p role="alert" className="type-secondary">
            {lang === 'my' ? 'အကောင့်ဝင်ရန် အဆင်သင့်မဖြစ်သေးပါ။' : 'Sign-in is unavailable at the moment.'}
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-brand underline underline-offset-4"
          >
            {lang === 'my' ? 'ပင်မစာမျက်နှာသို့ ပြန်ရန်' : 'Back to home'}
          </Link>
        </section>
      </AuthLayout>
    )
  return (
    <ClerkProvider
      publishableKey={key}
      appearance={{
        variables: {
          colorPrimary: '#151616',
          colorForeground: '#151616',
          colorMutedForeground: '#505858',
          colorRing: '#0f766e',
          colorDanger: '#b91c1c',
          borderRadius: '0.5rem',
          fontFamily: 'inherit',
        },
        elements: {
          cardBox: 'w-full max-w-md rounded-ds-lg border border-border-card shadow-panel',
          card: 'bg-surface px-5 py-6 sm:px-8',
          headerTitle: 'text-2xl font-semibold tracking-tight text-text-primary',
          headerSubtitle: 'text-sm text-text-secondary',
          formFieldLabel: 'text-sm font-medium text-label',
          formFieldInput: 'min-h-control rounded-ds-md border-border-control text-base',
          formButtonPrimary:
            'min-h-control rounded-ds-md bg-brand text-on-brand shadow-none hover:bg-brand-hover',
          socialButtonsBlockButton: 'min-h-control rounded-ds-md border-border-card',
          footerActionLink: 'text-suite hover:text-suite-hover underline-offset-4 hover:underline',
        },
      }}
      localization={lang === 'my' ? clerkMyanmar : undefined}
      signInUrl="/login"
      signUpUrl={import.meta.env.PROD ? undefined : '/register'}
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
    const timer = window.setInterval(() => {
      if (Date.parse(trialEndsAt) <= Date.now()) {
        setExpiredTrialKey(trialKey)
        window.clearInterval(timer)
      }
    }, 60_000)
    return () => window.clearInterval(timer)
  }, [trialEndsAt, trialKey])
  const trialExpired = Boolean(trialKey && expiredTrialKey === trialKey)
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
        {pathname === '/register' && !import.meta.env.PROD ? (
          <SignUp routing="hash" />
        ) : (
          <SignIn routing="hash" />
        )}
      </AuthLayout>
    )
  if (q.isPending) return <LoadingState label="Ordexa" />
  const controls = (
    <div className="flex max-w-full flex-wrap items-center gap-2 [&_.cl-organizationSwitcherTrigger]:max-w-44 [&_.cl-organizationPreviewMainIdentifier]:truncate">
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
    <div className="flex max-w-full flex-wrap items-center gap-2 [&_.cl-organizationSwitcherTrigger]:max-w-44 [&_.cl-organizationPreviewMainIdentifier]:truncate">
      {orgId && (
        <OrganizationSwitcher
          hidePersonal
          afterSelectOrganizationUrl="/onboarding"
          afterCreateOrganizationUrl="/onboarding"
        />
      )}
      <UserButton />
    </div>
  )
  if (!pathname.startsWith('/admin')) {
    if (!orgId) {
      if (pathname !== APP_PATHS.onboarding) return <Navigate replace to={APP_PATHS.onboarding} />
      if (import.meta.env.PROD)
        return (
          <>
            {workspaceControls}
            <OnboardingPage onRetry={() => void q.refetch()} />
          </>
        )
      return (
        <>
          <AuthLayout accountControls={workspaceControls}>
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
          <TrialExpiredPage />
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
        accountControls: shop ? workspaceControls : controls,
        session: q.data,
        isLoading: false,
        activeBusinessId: shop?.id ?? null,
        clearSession: clearSessionQueries,
        switchBusiness: async () => {
          location.assign('/onboarding')
        },
      }}
    >
      {children}
    </SessionContext.Provider>
  )
}
