import { lazy, Suspense } from 'react'
import { AdminLayout } from '@/app/layouts/admin-layout'
import { AdminGuard } from '@/app/guards/admin-guard'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { useTranslation } from 'react-i18next'
import { Navigate, Route, Routes } from 'react-router'
import { NotFoundPage } from '@/app/errors/not-found-page'
import { AuthLayout } from '@/app/layouts/auth-layout'
import { useLanguage } from '@/app/providers/language-context'
import { LoginPage, RegisterPage } from '@/features/auth'
import { APP_PATHS } from './paths'

const LandingPage = lazy(async () => ({
  default: (await import('@/features/landing')).LandingPage,
}))
const OnboardingPage = lazy(async () => ({
  default: (await import('@/app/pages/onboarding-page')).OnboardingPage,
}))
const DashboardLayout = lazy(async () => ({
  default: (await import('@/app/layouts/dashboard-layout')).DashboardLayout,
}))
const AdminPage = lazy(async () => ({ default: (await import('@/features/admin')).AdminPage }))
export function AppRouter() {
  const { t } = useTranslation('admin')
  const { lang, toggleLanguage } = useLanguage()

  return (
    <Routes>
      <Route
        path={APP_PATHS.home}
        element={
          <Suspense fallback={<LoadingState label={t('loading')} />}>
            <LandingPage lang={lang} onToggleLanguage={toggleLanguage} />
          </Suspense>
        }
      />
      {import.meta.env.PROD && (
        <>
          <Route path="/businesses/demo/*" element={<Navigate replace to={APP_PATHS.login} />} />
          <Route
            path={APP_PATHS.adminDemo + '/*'}
            element={<Navigate replace to={APP_PATHS.login} />}
          />
        </>
      )}
      <Route
        path={APP_PATHS.login}
        element={
          <AuthLayout>
            <LoginPage />
          </AuthLayout>
        }
      />
      <Route
        path={APP_PATHS.register}
        element={
          import.meta.env.PROD ? (
            <Navigate replace to={APP_PATHS.login} />
          ) : (
            <AuthLayout>
              <RegisterPage />
            </AuthLayout>
          )
        }
      />
      <Route
        path={APP_PATHS.onboarding}
        element={
          <Suspense fallback={<LoadingState label={t('loading')} />}>
            <OnboardingPage />
          </Suspense>
        }
      />
      <Route
        path="/businesses/:businessId/:module"
        element={
          <Suspense fallback={<LoadingState label={t('loading')} />}>
            <DashboardLayout />
          </Suspense>
        }
      />
      {!import.meta.env.PROD && (
        <Route
          path={APP_PATHS.adminDemo + '/:section?/:id?'}
          element={
            <AdminLayout>
              <Suspense fallback={<LoadingState label={t('loading')} />}>
                <AdminPage />
              </Suspense>
            </AdminLayout>
          }
        />
      )}
      <Route
        path="/admin/:section?/:id?"
        element={
          <AdminGuard>
            <AdminLayout>
              <Suspense fallback={<LoadingState label={t('loading')} />}>
                <AdminPage />
              </Suspense>
            </AdminLayout>
          </AdminGuard>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
