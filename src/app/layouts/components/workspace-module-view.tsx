import { lazy, Suspense, type ReactNode } from 'react'
import { BusinessProfilePage, type useBusinessProfile } from '@/features/business-profile'
import { DashboardPage, ShopDashboard, WorkspaceModulePage } from '@/features/dashboard'
import { EmployeesPage } from '@/features/employees'
import { LoadingState } from '@/shared/components/feedback/loading-state'

const ShopDirectory = lazy(async () => ({
  default: (await import('@/features/products')).ShopDirectory,
}))

const InventoryPage = lazy(async () => ({
  default: (await import('@/features/products')).InventoryPage,
}))

const PerformancePage = lazy(async () => ({
  default: (await import('@/features/performance-analytics')).PerformancePage,
}))

const MarketingAnalystPage = lazy(async () => ({
  default: (await import('@/features/marketing-analyst')).MarketingAnalystPage,
}))

const MarketingPlannerPage = lazy(async () => ({
  default: (await import('@/features/marketing-planner')).MarketingPlannerPage,
}))

const OrdersPage = lazy(async () => ({
  default: (await import('@/features/orders')).OrdersPage,
}))

const SalesAssistantPage = lazy(async () => ({
  default: (await import('@/features/sales-assistant')).SalesAssistantPage,
}))

interface WorkspaceModuleViewProps {
  businessId: string
  module: string
  title: string
  lang: 'en' | 'my'
  menuButton: ReactNode
  liveBusiness?: { id: string; name: string; role: string }
  currentUserId?: string
  demoShop?: NonNullable<ReturnType<typeof useBusinessProfile>['data']>
  isProfilePending: boolean
}

export function WorkspaceModuleView({
  businessId,
  module,
  title,
  lang,
  menuButton,
  liveBusiness,
  currentUserId,
  demoShop,
  isProfilePending,
}: WorkspaceModuleViewProps) {
  switch (module) {
    case 'dashboard':
      return liveBusiness ? (
        <ShopDashboard
          businessId={liveBusiness.id}
          shop={{ name: liveBusiness.name, logo: '' }}
          title={title}
          menuButton={menuButton}
          lang={lang}
        />
      ) : (
        <DashboardPage shop={demoShop} title={title} menuButton={menuButton} lang={lang} />
      )

    case 'products':
      if (liveBusiness) {
        return (
          <Suspense fallback={<LoadingState label={title} />}>
            <ShopDirectory
              key={liveBusiness.id + module}
              kind="products"
              readOnly={liveBusiness.role === 'STAFF'}
              businessId={liveBusiness.id}
              title={title}
              menuButton={menuButton}
            />
          </Suspense>
        )
      }
      return (
        <Suspense fallback={<LoadingState label={title} />}>
          <InventoryPage title={title} menuButton={menuButton} />
        </Suspense>
      )

    case 'customers':
      return liveBusiness ? (
        <Suspense fallback={<LoadingState label={title} />}>
          <ShopDirectory
            key={liveBusiness.id + module}
            kind="customers"
            businessId={liveBusiness.id}
            title={title}
            menuButton={menuButton}
          />
        </Suspense>
      ) : (
        <WorkspaceModulePage title={title} />
      )

    case 'members':
      return liveBusiness ? (
        <EmployeesPage
          businessId={liveBusiness.id}
          currentUserId={currentUserId}
          title={title}
          menuButton={menuButton}
        />
      ) : (
        <WorkspaceModulePage title={title} />
      )

    case 'profile':
      return (
        <BusinessProfilePage
          key={businessId}
          title={title}
          menuButton={menuButton}
          businessId={businessId}
          canEdit={!liveBusiness || liveBusiness.role === 'OWNER'}
        />
      )

    case 'performance':
      return (
        <Suspense fallback={<LoadingState label={title} />}>
          <PerformancePage
            key={businessId}
            businessId={businessId}
            title={title}
            menuButton={menuButton}
            lang={lang}
          />
        </Suspense>
      )

    case 'sales-assistant':
      return (
        <Suspense fallback={<LoadingState label={title} />}>
          <SalesAssistantPage businessId={businessId} title={title} menuButton={menuButton} />
        </Suspense>
      )

    case 'marketing-analyst':
      return (
        <Suspense fallback={<LoadingState label={title} />}>
          {isProfilePending ? (
            <LoadingState label={title} />
          ) : (
            <MarketingAnalystPage
              shop={
                demoShop
                  ? {
                      category: demoShop.category,
                      products: demoShop.products.map((item) => item.name),
                    }
                  : undefined
              }
              menuButton={menuButton}
              key={businessId}
              businessId={businessId}
            />
          )}
        </Suspense>
      )

    case 'marketing-planner':
      return (
        <Suspense fallback={<LoadingState label={title} />}>
          <MarketingPlannerPage key={businessId} businessId={businessId} />
        </Suspense>
      )

    case 'orders':
      return (
        <Suspense fallback={<LoadingState label={title} />}>
          <OrdersPage
            checkoutOnly={liveBusiness?.role === 'STAFF'}
            menuButton={menuButton}
            key={businessId}
            businessId={businessId}
          />
        </Suspense>
      )

    default:
      return <WorkspaceModulePage title={title} />
  }
}
