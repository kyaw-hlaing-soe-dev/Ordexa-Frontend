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
  const [open, setOpen] = useState(false)
  if (!links.some(([k]) => k === section) || (id && !['users', 'businesses'].includes(section)))
    return <NotFoundPage />
  const nav = (
    <nav
      aria-label={t(demo ? 'demo' : 'liveAdmin')}
      className="flex min-h-dvh flex-col gap-1 p-4 text-sm"
    >
      <div className="mb-4 flex items-center gap-2 border-b border-border-card px-2 pb-4 type-card text-brand">
        <OrdexaLogo />
        Ordexa Admin
      </div>
      {links.map(([k, Icon, group]) => (
        <div key={k}>
          {group && (
            <p className="mt-4 mb-2 px-3 text-caption font-semibold text-brand-hover">
              {group === 'AI' ? group : t(group)}
            </p>
          )}
          <NavLink
            end={k === 'overview'}
            onClick={() => setOpen(false)}
            to={root + (k === 'overview' ? '' : '/' + k)}
            className={({ isActive }) =>
              'flex items-center gap-3 rounded-ds-md px-3 py-2.5 font-medium ' +
              (isActive ? 'bg-brand-soft text-brand-hover font-semibold' : 'hover:bg-row-hover')
            }
          >
            <Icon size={17} aria-hidden />
            {t(k)}
          </NavLink>
        </div>
      ))}
      <div className="mt-auto rounded-xl bg-row-hover px-3 pt-4">
        <strong>{demo ? 'May Thu' : admin.data?.data.displayName}</strong>
        <p className="type-secondary">{t('SUPER_ADMIN')}</p>
        <Link
          className="mt-3 flex items-center gap-2 border-t py-3 hover:underline"
          to={demo ? APP_PATHS.demoDashboard : '/'}
        >
          <LogOut size={16} />
          {t('exit')}
        </Link>
      </div>
    </nav>
  )
  return (
    <div className="dashboard-layout min-h-dvh bg-surface text-text-body lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r bg-surface lg:block">
        {nav}
      </aside>
      <main className="min-w-0 bg-surface-shell">
        <PageHeader
          title={t(section)}
          menuButton={
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="lg:hidden" variant="ghost" aria-label={t('menu')}>
                  <Menu />
                </Button>
              </DialogTrigger>
              <DialogContent
                aria-describedby={undefined}
                closeLabel={t('close')}
                className="top-0 left-0 h-dvh max-h-dvh max-w-xs translate-x-0 translate-y-0 rounded-none bg-surface-shell p-0"
              >
                <DialogTitle className="sr-only">{t('menu')}</DialogTitle>
                {nav}
              </DialogContent>
            </Dialog>
          }
          actions={
            <>
              {demo && <Badge>{t('demo')}</Badge>}
              <Button variant="outline" onClick={toggleLanguage}>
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
