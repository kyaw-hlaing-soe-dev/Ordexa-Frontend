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
    ? 'nav-hidden-label opacity-0 [@media(hover:none)]:opacity-100 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 transition-opacity duration-150'
    : undefined

  return (
    <nav
      className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 md:[&>div]:w-[244px]"
      aria-label={t('workspaceNav')}
    >
      <div className="flex items-center gap-3 py-4 max-md:pr-10">
        <OrdexaLogo />
        <div className={cn('min-w-0', labelClass)}>
          <strong className="block text-lg font-bold tracking-tight text-text-primary">
            Ordexa
          </strong>
          <p className="text-caption leading-6 text-muted-text">
            {lang === 'en' ? 'Sales Workspace' : 'အရောင်းလုပ်ငန်းခွင်'}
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
                'px-2.5 pb-1.5 text-[11px] font-semibold text-[#475569] [&:lang(en)]:uppercase [&:lang(en)]:tracking-wider',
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
                    'flex min-h-10 items-center gap-3 rounded-ds-sm px-2.5 py-2 text-sm font-medium leading-[var(--control-leading)] text-text-body transition-colors duration-150 hover:bg-row-hover hover:text-text-primary focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-suite)]',
                    isActive &&
                      'bg-brand-soft font-semibold text-text-primary shadow-[inset_3px_0_var(--color-suite)] hover:bg-brand-soft hover:text-text-primary',
                  )
                }
              >
                <Icon className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
                <span className={cn('truncate', labelClass)}>{names[lang]}</span>
              </NavLink>
            ))}
          </div>
        ))}
    </nav>
  )
}
