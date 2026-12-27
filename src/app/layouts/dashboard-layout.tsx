import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation, useParams } from 'react-router'
import { Menu, PanelLeft, X } from 'lucide-react'
import { appConfig } from '@/app/config/app.config'
import { NotFoundPage } from '@/app/errors/not-found-page'
import { useLanguage } from '@/app/providers/language-context'
import { useAppSession } from '@/app/providers/session-context'
import { canOpenModule, findDestination } from '@/app/router/navigation'
import { APP_PATHS } from '@/app/router/paths'
import { AppSidebar } from './components/app-sidebar'
import { SidebarControls } from './components/sidebar-controls'
import { WorkspaceModuleView } from './components/workspace-module-view'

const HEADER_MODULES = new Set([
  'members',
  'settings',
  'customers',
  'products',
  'orders',
  'profile',
  'dashboard',
  'sales-assistant',
  'sales-overview',
])

export function DashboardLayout() {
  const { businessId, module } = useParams()
  const { lang, toggleLanguage } = useLanguage()
  const { t } = useTranslation('common')
  const { key, search, hash } = useLocation()

  const [compact, setCompact] = useState(() => localStorage.getItem('ordexa-nav') === 'compact')
  const drawerRef = useRef<HTMLDialogElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)

  const page = findDestination(module)
  const { session } = useAppSession()
  const live = session?.businesses.find((b) => b.id === businessId)
  const demoWorkspace = appConfig.isDemoWorkspace(businessId)
  const isValidWorkspace = Boolean(page && (demoWorkspace || live))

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

  if (demoWorkspace && businessId && module === 'inventory') {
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
      className="relative z-[1] inline-grid min-h-9 min-w-9 shrink-0 place-items-center rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface)] text-text-primary transition-colors hover:bg-[var(--color-row-hover)] md:hidden"
    >
      <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  )

  return (
    <div
      data-compact={compact}
      className="dashboard-layout grid min-h-dvh grid-cols-[minmax(0,1fr)] bg-surface-shell text-body text-text-body md:grid-cols-[68px_minmax(0,1fr)] md:[@media(hover:none)]:grid-cols-[272px_minmax(0,1fr)]"
    >
      <aside className="group sticky top-0 z-10 hidden h-dvh w-[68px] self-start overflow-hidden border-r border-border-card bg-surface motion-safe:transition-[width] duration-200 hover:w-[272px] has-[:focus-visible]:w-[272px] [@media(hover:none)]:w-[272px] md:flex md:flex-col">
        <AppSidebar role={live?.role} collapsed businessId={businessId} lang={lang} />
        <button
          className="mx-3 my-1 hidden min-h-10 items-center gap-3 rounded-ds-sm px-2.5 text-sm font-medium text-muted-text transition-colors hover:bg-row-hover hover:text-text-primary xl:flex"
          type="button"
          aria-expanded={!compact}
          aria-label={lang === 'en' ? 'Toggle sidebar' : 'ဘေးမီနူး အဖွင့်အပိတ်'}
          onClick={() => {
            setCompact(!compact)
            localStorage.setItem('ordexa-nav', compact ? 'expanded' : 'compact')
          }}
        >
          <PanelLeft size={18} className="shrink-0" aria-hidden="true" />
          {!compact && (
            <span className="truncate">{lang === 'en' ? 'Collapse sidebar' : 'မီနူး ချုံ့မည်'}</span>
          )}
        </button>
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
        className="fixed inset-[0_auto_0_0] m-0 h-dvh max-h-none w-[min(300px,90vw)] flex-col border-0 border-r border-border-card bg-surface p-0 text-inherit shadow-raised open:flex backdrop:bg-slate-950/40"
      >
        <button
          type="button"
          aria-label={t('closeNav')}
          onClick={() => drawerRef.current?.close?.()}
          className="absolute top-2.5 right-2.5 grid min-h-9 min-w-9 place-items-center rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface)] text-text-primary hover:bg-[var(--color-row-hover)]"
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
        />
      </main>
    </div>
  )
}
