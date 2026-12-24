import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useParams } from 'react-router'
import { Menu, X } from 'lucide-react'
import { appConfig } from '@/app/config/app.config'
import { NotFoundPage } from '@/app/errors/not-found-page'
import { useLanguage } from '@/app/providers/language-context'
import { useAppSession } from '@/app/providers/session-context'
import { canOpenModule, findDestination } from '@/app/router/navigation'
import { APP_PATHS } from '@/app/router/paths'
import { useBusinessProfile } from '@/features/business-profile'
import { AppSidebar } from './components/app-sidebar'
import { SidebarControls } from './components/sidebar-controls'
import { WorkspaceModuleView } from './components/workspace-module-view'

const HEADER_MODULES = new Set([
  'products',
  'orders',
  'profile',
  'performance',
  'dashboard',
  'marketing-analyst',
  'sales-assistant',
])

export function DashboardLayout() {
  const { businessId, module } = useParams()
  const { lang, toggleLanguage } = useLanguage()
  const { t } = useTranslation('common')
  const { key, search, hash } = useLocation()

  const drawerRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)

  const page = findDestination(module)
  const { session } = useAppSession()
  const live = session?.businesses.find((b) => b.id === businessId)
  const isValidWorkspace = Boolean(page && (businessId === appConfig.demoBusinessId || live))

  const profile = useBusinessProfile(
    businessId ?? '',
    isValidWorkspace && !live && (module === 'marketing-analyst' || module === 'dashboard'),
  )
  const shop = profile.data

  useEffect(() => {
    drawerRef.current?.close?.()
    if (isValidWorkspace && page) {
      document.title = `${page[lang]} · Ordexa`
    }
  }, [key, lang, page, isValidWorkspace])

  useEffect(() => {
    const breakpoint = window.matchMedia('(min-width: 768px)')
    const onResize = () => {
      if (breakpoint.matches) {
        drawerRef.current?.close?.()
      }
    }
    breakpoint.addEventListener('change', onResize)
    return () => breakpoint.removeEventListener('change', onResize)
  }, [])

  if (businessId === appConfig.demoBusinessId && module === 'inventory') {
    return (
      <Navigate
        replace
        to={{ pathname: APP_PATHS.businessModule(businessId, 'products'), search, hash }}
      />
    )
  }

  if (!isValidWorkspace || !page || !businessId || !module) {
    return <NotFoundPage />
  }

  if (live && !canOpenModule(module, live.role))
    return <Navigate replace to={APP_PATHS.businessModule(businessId, 'dashboard')} />
  const hasPageHeader = HEADER_MODULES.has(module)
  const menuButton = (
    <button
      ref={openerRef}
      type="button"
      aria-label={t('workspaceNav')}
      aria-haspopup="dialog"
      onClick={() => drawerRef.current?.showModal?.()}
      className="relative z-[1] inline-grid min-h-9 min-w-9 shrink-0 place-items-center rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface)] hover:bg-[var(--pale)] md:hidden"
    >
      <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  )

  return (
    <div className="dashboard-layout grid min-h-dvh grid-cols-[minmax(0,1fr)] bg-[var(--color-surface-subtle)] text-body text-text-body md:grid-cols-[68px_minmax(0,1fr)] md:[@media(hover:none)]:grid-cols-[272px_minmax(0,1fr)]">
      <aside className="group sticky top-0 z-10 hidden h-dvh w-[68px] self-start overflow-hidden border-r border-border-card bg-[var(--color-surface-shell)] motion-safe:transition-[width] duration-200 hover:w-[272px] has-[:focus-visible]:w-[272px] [@media(hover:none)]:w-[272px] md:flex md:flex-col">
        <AppSidebar role={live?.role} collapsed businessId={businessId} lang={lang} />
        <SidebarControls lang={lang} onToggleLanguage={toggleLanguage} />
      </aside>

      <dialog
        ref={drawerRef}
        aria-label={t('workspaceNav')}
        onClose={() => openerRef.current?.focus()}
        onClick={(event) => {
          if (event.target === drawerRef.current) {
            const box = drawerRef.current.getBoundingClientRect()
            if (
              event.clientX >= box.right ||
              event.clientX < box.left ||
              event.clientY < box.top ||
              event.clientY >= box.bottom
            ) {
              drawerRef.current.close()
            }
          }
        }}
        className="fixed inset-[0_auto_0_0] m-0 flex-col open:flex h-dvh max-h-none w-[min(300px,90vw)] border-0 bg-[var(--color-surface-shell)] p-0 text-inherit backdrop:bg-black/40"
      >
        <button
          type="button"
          aria-label={t('closeNav')}
          onClick={() => drawerRef.current?.close?.()}
          className="absolute top-2 right-2 grid min-h-9 min-w-9 place-items-center rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface)] hover:bg-[var(--pale)]"
        >
          <X className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
        <AppSidebar
          role={live?.role}
          businessId={businessId}
          lang={lang}
          onSelect={() => drawerRef.current?.close?.()}
        />
        <SidebarControls lang={lang} onToggleLanguage={toggleLanguage} />
      </dialog>

      <main className={hasPageHeader ? 'min-w-0 bg-surface-shell' : 'min-w-0 p-panel md:p-6'}>
        {!hasPageHeader && <div className="mb-3 md:hidden">{menuButton}</div>}
        <WorkspaceModuleView
          businessId={businessId}
          module={module}
          title={page[lang]}
          lang={lang}
          menuButton={menuButton}
          liveBusiness={live}
          currentUserId={session?.user.id}
          demoShop={shop ?? undefined}
          isProfilePending={profile.isPending}
        />
      </main>
    </div>
  )
}
