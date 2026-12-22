import { NavLink } from 'react-router'
import { useTranslation } from 'react-i18next'
import { canOpenModule, WORKSPACE_GROUPS } from '@/app/router/navigation'
import { APP_PATHS } from '@/app/router/paths'
import { OrdexaLogo } from '@/shared/components/ordexa-logo'
import { cn } from '@/shared/lib/utils'
import type { Language } from '@/shared/types/common.types'

interface AppSidebarProps {
  role?: import('@/features/auth').BusinessRole
  businessId: string
  lang: Language
  collapsed?: boolean
  onSelect?: () => void
}

export function AppSidebar({ role, businessId, lang, collapsed, onSelect }: AppSidebarProps) {
  const { t } = useTranslation('common')

  const labelClass = collapsed
    ? 'opacity-0 [@media(hover:none)]:opacity-100 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100'
    : undefined
  return (
    <nav
      className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden md:[&>div]:w-[240px] px-3"
      aria-label={t('workspaceNav')}
    >
      <div className="flex items-center gap-2.5 py-4 max-md:pr-10">
        <OrdexaLogo />
        <div className={labelClass}>
          <strong className="text-lg tracking-tight">Ordexa</strong>
          <p className="text-caption leading-6 text-muted-text">
            {lang === 'en' ? 'Sales & Marketing Workspace' : 'အရောင်းနှင့် စျေးကွက်ရှာဖွေရေး'}
          </p>
        </div>
      </div>
      {WORKSPACE_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => canOpenModule(item.path, role)),
      }))
        .filter((group) => group.items.length)
        .map((group) => (
          <div key={group.en} className="space-y-0.5 border-t border-border-card py-3">
            <h2
              className={cn(
                'px-2.5 pb-1 text-caption font-extralight text-text-secondary',
                labelClass,
              )}
            >
              {group[lang]}
            </h2>
            {group.items.map(({ path, icon: Icon, ...names }) => (
              <NavLink
                key={path}
                end
                to={APP_PATHS.businessModule(businessId, path)}
                onClick={onSelect}
                title={names[lang]}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-10 items-center gap-3 rounded-ds-sm px-2.5 py-2 text-sm font-medium leading-[var(--control-leading)] text-label transition-colors hover:bg-[var(--pale)] hover:text-brand focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand',
                    isActive &&
                      'bg-brand font-semibold text-on-brand hover:bg-brand-hover hover:text-on-brand',
                  )
                }
              >
                <Icon className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
                <span className={labelClass}>{names[lang]}</span>
              </NavLink>
            ))}
          </div>
        ))}
    </nav>
  )
}
