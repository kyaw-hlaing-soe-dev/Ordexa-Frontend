import { LanguageSettings } from './language-settings'
import { lazy, Suspense, type ReactNode } from 'react'
import { BusinessProfilePage, type useBusinessProfile } from '@/features/business-profile'
import { DashboardPage, ShopDashboard, WorkspaceModulePage } from '@/features/dashboard'
import { EmployeesPage } from '@/features/employees'
import { ShopSettings } from '@/features/business-profile'
import { LoadingState } from '@/shared/components/feedback/loading-state'

const ShopDirectory = lazy(async () => ({
  default: (await import('@/features/products')).ShopDirectory,
}))

const InventoryPage = lazy(async () => ({
  default: (await import('@/features/products')).InventoryPage,
}))

const OrdersPage = lazy(async () => ({
  default: (await import('@/features/orders')).OrdersPage,
}))

const SalesAssistantPage = lazy(async () => ({
  default: (await import('@/features/sales-assistant')).SalesAssistantPage,
}))

const SalesOverviewPage = lazy(async () => ({
  default: (await import('@/features/insights-reports')).SalesOverviewPage,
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
}: WorkspaceModuleViewProps) {
  switch (module) {
    case 'settings':
      return (
        <div className="mx-auto max-w-6xl space-y-6">
          <h1 className="type-page">{title}</h1>
          <LanguageSettings />
          {liveBusiness && (
            <ShopSettings businessId={liveBusiness.id} canEdit={liveBusiness.role === 'OWNER'} />
          )}
        </div>
      )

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
          <InventoryPage businessId="demo" title={title} menuButton={menuButton} />
        </Suspense>
      )

    case 'customers':
      return (
        <Suspense fallback={<LoadingState label={title} />}>
          <ShopDirectory
            key={businessId + module}
            kind="customers"
            businessId={businessId}
            title={title}
            menuButton={menuButton}
          />
        </Suspense>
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

    case 'sales-assistant':
      return (
        <Suspense fallback={<LoadingState label={title} />}>
          <SalesAssistantPage
            key={businessId}
            businessId={businessId}
            title={title}
            menuButton={menuButton}
          />
        </Suspense>
      )

    case 'sales-overview':
      return (
        <Suspense fallback={<LoadingState label={title} />}>
          <SalesOverviewPage businessId={businessId} key={businessId} menuButton={menuButton} />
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
