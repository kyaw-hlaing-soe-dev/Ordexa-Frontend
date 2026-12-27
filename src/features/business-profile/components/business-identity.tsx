import { Store } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Badge } from '@/shared/components/ui/badge'
import type { Profile } from '../schemas/business-profile.schema'

export function Logo({ name, logo }: Pick<Profile, 'name' | 'logo'>) {
  const first = new Intl.Segmenter('my').segment(name.trim())[Symbol.iterator]().next()
    .value?.segment
  return (
    <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-ds-lg border border-border-card bg-surface-shell text-xl font-bold text-text-primary shadow-panel sm:size-[72px]">
      {logo ? (
        <img className="size-full object-contain" src={logo} alt="" />
      ) : (
        first?.toUpperCase() || <Store aria-hidden className="size-7 text-text-secondary" />
      )}
    </span>
  )
}

export function BusinessIdentity({ profile }: { profile: Profile }) {
  const { t } = useTranslation('analyst')
  return (
    <WorkspaceCard contentClassName="flex flex-wrap items-center gap-4 p-5 sm:gap-5 sm:p-6">
      <Logo {...profile} />
      <div className="min-w-0 flex-1 space-y-1.5 wrap-anywhere">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight text-text-primary sm:text-2xl">
            {profile.name}
          </h2>
          <Badge variant="suite">{t(profile.category)}</Badge>
        </div>
        {profile.city ? (
          <p className="text-sm text-text-secondary">{profile.city}</p>
        ) : null}
      </div>
    </WorkspaceCard>
  )
}
