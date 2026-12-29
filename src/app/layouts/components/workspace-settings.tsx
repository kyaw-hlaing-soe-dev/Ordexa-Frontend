import { useSearchParams } from 'react-router'
import {
  ArrowLeftRight,
  Globe,
  ShieldCheck,
  Store,
  UserRound,
} from 'lucide-react'
import { PageHeader } from '@/shared/components/common/page-header'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Tabs } from '@/shared/components/ui/tabs'
import { ShopSettings } from '@/features/business-profile'
import { useAppSession } from '@/app/providers/session-context'
import type { Language } from '@/shared/types/common.types'
import { LanguageSettings } from './language-settings'
import { UserMenu } from './user-menu'

type SettingsTab = 'language' | 'account' | 'shop'

interface WorkspaceSettingsProps {
  title: string
  lang: Language
  menuButton: React.ReactNode
  liveBusiness?: { id: string; name: string; role: import('@/features/auth').BusinessRole }
}

const roleLabels: Record<import('@/features/auth').BusinessRole, { en: string; my: string }> = {
  OWNER: { en: 'Owner', my: 'ဆိုင်ပိုင်ရှင်' },
  MANAGER: { en: 'Manager', my: 'မန်နေဂျာ' },
  STAFF: { en: 'Staff', my: 'ဝန်ထမ်း' },
}

export function WorkspaceSettings({
  title,
  lang,
  menuButton,
  liveBusiness,
}: WorkspaceSettingsProps) {
  const [params, setParams] = useSearchParams()
  const { accountControls, session, switchBusiness } = useAppSession()
  const requested = params.get('tab')
  const tab: SettingsTab =
    requested === 'account' || requested === 'shop' ? requested : 'language'

  const selectTab = (next: SettingsTab) => {
    const updated = new URLSearchParams(params)
    if (next === 'language') updated.delete('tab')
    else updated.set('tab', next)
    setParams(updated, { replace: true })
  }

  return (
    <>
      <PageHeader title={title} actions={null} menuButton={menuButton} />
      <div className="mx-auto max-w-6xl space-y-5 p-panel md:p-6">
        <Tabs
          value={tab}
          onValueChange={selectTab}
          ariaLabel={title}
          items={[
            {
              value: 'language',
              label: (
                <span className="inline-flex items-center gap-2">
                  <Globe size={15} aria-hidden />
                  <span>{lang === 'en' ? 'Language' : 'ဘာသာစကား'}</span>
                </span>
              ),
            },
            {
              value: 'account',
              label: (
                <span className="inline-flex items-center gap-2">
                  <UserRound size={15} aria-hidden />
                  <span>{lang === 'en' ? 'Account' : 'အကောင့်'}</span>
                </span>
              ),
            },
            {
              value: 'shop',
              label: (
                <span className="inline-flex items-center gap-2">
                  <Store size={15} aria-hidden />
                  <span>{lang === 'en' ? 'Shop' : 'ဆိုင်'}</span>
                </span>
              ),
            },
          ]}
        />

        {tab === 'language' && <LanguageSettings />}

        {tab === 'account' && (
          <div className="space-y-4">
            {/* Profile & Identity */}
            <WorkspaceCard contentClassName="space-y-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-card pb-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-ds-md border border-border-card bg-surface-shell text-[var(--color-suite)]">
                    <UserRound size={18} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-text-primary">
                        {session?.user.displayName ?? (lang === 'en' ? 'Account' : 'အကောင့်')}
                      </h2>
                      {liveBusiness && (
                        <Badge variant="suite">{roleLabels[liveBusiness.role][lang]}</Badge>
                      )}
                    </div>
                    <p className="truncate text-sm text-text-secondary">
                      {session?.user.email ??
                        (lang === 'en'
                          ? 'Preview workspace (not signed in)'
                          : 'နမူနာ လုပ်ငန်းခွင် (အကောင့်မဝင်ထားပါ)')}
                    </p>
                  </div>
                </div>
                <div className="shrink-0">{accountControls ?? <UserMenu />}</div>
              </div>

              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-ds-md border border-border-card bg-surface-shell px-4 py-3">
                  <dt className="text-xs font-medium text-text-secondary">
                    {lang === 'en' ? 'Display name' : 'ပြသမည့်အမည်'}
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-text-primary">
                    {session?.user.displayName ?? '—'}
                  </dd>
                </div>
                <div className="rounded-ds-md border border-border-card bg-surface-shell px-4 py-3">
                  <dt className="text-xs font-medium text-text-secondary">
                    {lang === 'en' ? 'Email address' : 'အီးမေးလ်'}
                  </dt>
                  <dd className="mt-0.5 truncate text-sm font-semibold text-text-primary">
                    {session?.user.email ?? '—'}
                  </dd>
                </div>
              </dl>
            </WorkspaceCard>

            {/* Active Workspace & Access */}
            <WorkspaceCard contentClassName="space-y-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h2 className="text-base font-semibold text-text-primary">
                    {lang === 'en' ? 'Workspace access' : 'လုပ်ငန်းခွင် အသုံးပြုခွင့်'}
                  </h2>
                  <p className="type-secondary">
                    {lang === 'en'
                      ? 'Your current shop and assigned permissions.'
                      : 'လက်ရှိဆိုင်နှင့် သတ်မှတ်ထားသော လုပ်ပိုင်ခွင့်။'}
                  </p>
                </div>
                {liveBusiness && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void switchBusiness(liveBusiness.id)}
                  >
                    <ArrowLeftRight size={15} aria-hidden />
                    {lang === 'en' ? 'Switch shop' : 'ဆိုင်ပြောင်းရန်'}
                  </Button>
                )}
              </div>

              <dl className="grid gap-3 border-t border-border-card pt-4 sm:grid-cols-3">
                <div className="rounded-ds-md border border-border-card bg-surface-shell px-4 py-3">
                  <dt className="text-xs font-medium text-text-secondary">
                    {lang === 'en' ? 'Active shop' : 'လက်ရှိဆိုင်'}
                  </dt>
                  <dd className="mt-0.5 truncate text-sm font-semibold text-text-primary">
                    {liveBusiness?.name ?? (lang === 'en' ? 'Demo shop' : 'နမူနာဆိုင်')}
                  </dd>
                </div>
                <div className="rounded-ds-md border border-border-card bg-surface-shell px-4 py-3">
                  <dt className="text-xs font-medium text-text-secondary">
                    {lang === 'en' ? 'Role' : 'ရာထူး'}
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-text-primary">
                    {liveBusiness ? roleLabels[liveBusiness.role][lang] : '—'}
                  </dd>
                </div>
                <div className="rounded-ds-md border border-border-card bg-surface-shell px-4 py-3">
                  <dt className="text-xs font-medium text-text-secondary">
                    {lang === 'en' ? 'Currency & Timezone' : 'ငွေကြေးနှင့် အချိန်ဇုန်'}
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-text-primary">
                    MMK · Asia/Yangon
                  </dd>
                </div>
              </dl>
            </WorkspaceCard>

            {/* Security & Session */}
            <WorkspaceCard contentClassName="flex flex-wrap items-start gap-3 p-5 sm:p-6">
              <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-ds-md border border-border-card bg-surface-shell text-[var(--color-suite)]">
                <ShieldCheck size={17} aria-hidden />
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <h2 className="text-base font-semibold text-text-primary">
                  {lang === 'en' ? 'Security & sign-in' : 'လုံခြုံရေးနှင့် အကောင့်ဝင်ခြင်း'}
                </h2>
                <p className="type-secondary">
                  {lang === 'en'
                    ? 'Manage your password, connected emails, active sessions, and sign out from your account avatar menu above.'
                    : 'စကားဝှက်၊ အီးမေးလ်၊ ဝင်ရောက်ထားသော စက်ပစ္စည်းများနှင့် အကောင့်ထွက်ခြင်းကို အပေါ်ရှိ အကောင့်ပုံမှ စီမံနိုင်ပါသည်။'}
                </p>
              </div>
            </WorkspaceCard>
          </div>
        )}

        {tab === 'shop' &&
          (liveBusiness ? (
            <ShopSettings
              key={liveBusiness.id}
              businessId={liveBusiness.id}
              canEdit={liveBusiness.role === 'OWNER'}
            />
          ) : (
            <WorkspaceCard contentClassName="p-6">
              <p className="text-sm text-text-secondary">
                {lang === 'en'
                  ? 'Sign in with a shop account to manage payment methods, delivery fees, and order numbering.'
                  : 'ငွေချေနည်း၊ ပို့ခနှင့် အော်ဒါနံပါတ် စီမံရန် ဆိုင်အကောင့်ဖြင့် ဝင်ရောက်ပါ။'}
              </p>
            </WorkspaceCard>
          ))}
      </div>
    </>
  )
}
