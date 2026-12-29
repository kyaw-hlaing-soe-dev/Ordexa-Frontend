import { useAppSession } from '../providers/session-context'
import { LanguageSettings } from './components/language-settings'
import { useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import {
  LayoutDashboard,
  Store,
  Users,
  ShieldCheck,
  ChartColumn,
  SlidersHorizontal,
  History,
  Settings,
  PanelLeft,
  Menu,
  LogOut,
} from 'lucide-react'
import { PageHeader } from '@/shared/components/common/page-header'
import { OrdexaLogo } from '@/shared/components/ordexa-logo'
import { Button } from '@/shared/components/ui/button'
import { Badge } from '@/shared/components/ui/badge'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog'
import { APP_PATHS } from '@/app/router/paths'
import { NotFoundPage } from '@/app/errors/not-found-page'
import { useLanguage } from '@/app/providers/language-context'
import { loadAdminIdentity } from '@/app/admin-access'

const links = [
  ['overview', LayoutDashboard, ''],
  ['businesses', Store, 'management'],
  ['users', Users, ''],
  ['administrators', ShieldCheck, ''],
  ['ai-usage', ChartColumn, 'AI'],
  ['ai-limits', SlidersHorizontal, ''],
  ['activity-logs', History, 'system'],
  ['settings', Settings, ''],
] as const

export function AdminLayout({ children }: { children: ReactNode }) {
  const { accountControls } = useAppSession()
  const { section = 'overview', id } = useParams()
  const { pathname } = useLocation()
  const demo = pathname === APP_PATHS.adminDemo || pathname.startsWith(APP_PATHS.adminDemo + '/')
  const admin = useQuery({
    queryKey: ['admin', 'live', 'me'],
    queryFn: loadAdminIdentity,
    enabled: !demo,
    retry: false,
    staleTime: 30_000,
  })
  const root = demo ? APP_PATHS.adminDemo : '/admin'
  const { lang, toggleLanguage } = useLanguage()
  const { t } = useTranslation('admin')
  const [compact, setCompact] = useState(
    () => localStorage.getItem('ordexa-admin-nav') === 'compact',
  )
  const [open, setOpen] = useState(false)
  if (!links.some(([k]) => k === section) || (id && !['users', 'businesses'].includes(section)))
    return <NotFoundPage />
  const nav = (mini = false) => (
    <nav
      aria-label={t(demo ? 'demo' : 'liveAdmin')}
      className="flex min-h-dvh flex-col gap-1 p-4 text-sm"
    >
      <div className="mb-3 flex items-center gap-3 border-b border-border-card px-1 pb-4">
        <OrdexaLogo />
        <div className={mini ? 'sr-only' : undefined}>
          <strong className="block text-base font-bold tracking-tight text-text-primary">
            Ordexa Admin
          </strong>
          <span className="text-xs text-muted-text">{t(demo ? 'demo' : 'liveAdmin')}</span>
        </div>
      </div>
      {links.map(([k, Icon, group]) => (
        <div key={k}>
          {group && !mini && (
            <p className="mt-4 mb-1.5 px-3 text-[11px] font-semibold text-[#475569] [&:lang(en)]:uppercase [&:lang(en)]:tracking-wider">
              {group === 'AI' ? group : t(group)}
            </p>
          )}
          <NavLink
            title={t(k)}
            end={k === 'overview'}
            onClick={() => setOpen(false)}
            to={root + (k === 'overview' ? '' : '/' + k)}
            className={({ isActive }) =>
              'flex min-h-10 items-center gap-3 rounded-ds-sm px-3 py-2 font-medium transition-colors ' +
              (isActive
                ? 'bg-brand-soft font-semibold text-text-primary shadow-[inset_3px_0_var(--color-suite)]'
                : 'text-text-body hover:bg-row-hover hover:text-text-primary')
            }
          >
            <Icon size={17} aria-hidden />
            <span className={mini ? 'sr-only' : undefined}>{t(k)}</span>
          </NavLink>
        </div>
      ))}
      <div className="mt-auto pt-4">
        <button
          type="button"
          className="hidden min-h-10 w-full items-center gap-3 rounded-ds-sm px-3 text-text-secondary hover:bg-row-hover lg:flex"
          aria-expanded={!mini}
          title={t(mini ? 'expandNav' : 'collapseNav')}
          onClick={() => {
            setCompact(!mini)
            localStorage.setItem('ordexa-admin-nav', mini ? 'expanded' : 'compact')
          }}
        >
          <PanelLeft size={17} aria-hidden />
          <span className={mini ? 'sr-only' : undefined}>
            {t(mini ? 'expandNav' : 'collapseNav')}
          </span>
        </button>
        <div className="mt-2 border-t border-border-card px-3 pt-3">
          <div className={mini ? 'sr-only' : undefined}>
            <strong className="block text-text-primary">
              {demo ? 'May Thu' : admin.data?.data.displayName}
            </strong>
            <p className="type-secondary">{t('SUPER_ADMIN')}</p>
          </div>
          <Link
            title={t('exit')}
            className="mt-3 flex items-center gap-2 border-t border-border-card py-3 font-medium text-text-body hover:text-text-primary hover:underline"
            to={demo ? APP_PATHS.demoDashboard : '/'}
          >
            <LogOut size={16} aria-hidden />
            <span className={mini ? 'sr-only' : undefined}>{t('exit')}</span>
          </Link>
        </div>
      </div>
    </nav>
  )
  return (
    <div
      className={
        'dashboard-layout min-h-dvh bg-surface text-text-body lg:grid ' +
        (compact ? 'lg:grid-cols-[76px_minmax(0,1fr)]' : 'lg:grid-cols-[15.5rem_minmax(0,1fr)]')
      }
    >
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r border-border-card bg-surface lg:block">
        {nav(compact)}
      </aside>
      <main className="min-w-0 bg-surface-shell">
        <PageHeader
          title={t(section)}
          contextBadge={demo ? <Badge variant="suite">{t('demo')}</Badge> : undefined}
          menuButton={
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="lg:hidden" variant="outline" size="icon" aria-label={t('menu')}>
                  <Menu className="h-[18px] w-[18px]" aria-hidden />
                </Button>
              </DialogTrigger>
              <DialogContent
                aria-describedby={undefined}
                closeLabel={t('close')}
                className="top-0 left-0 h-dvh max-h-dvh max-w-xs translate-x-0 translate-y-0 rounded-none bg-surface p-0"
              >
                <DialogTitle className="sr-only">{t('menu')}</DialogTitle>
                {nav()}
              </DialogContent>
            </Dialog>
          }
          actions={
            <>
              {' '}
              {accountControls}
              <Button variant="outline" size="sm" onClick={toggleLanguage}>
                {lang === 'my' ? 'English' : 'မြန်မာ'}
              </Button>
            </>
          }
        />
        <div className="mx-auto max-w-6xl space-y-6 p-panel [overflow-wrap:anywhere] md:p-6">
          {section === 'settings' && <LanguageSettings />}
          {children}
        </div>
      </main>
    </div>
  )
}
