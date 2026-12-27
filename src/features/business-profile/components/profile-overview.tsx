import { ExternalLink, Globe, Mail, MapPin, Phone, Store } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Badge } from '@/shared/components/ui/badge'
import { contacts, platforms, socialUrl, type Profile } from '../schemas/business-profile.schema'
import { BusinessIdentity } from './business-identity'

const contactIcons = {
  phone: Phone,
  email: Mail,
  city: MapPin,
  address: MapPin,
} as const

export function ProfileOverview({ profile }: { profile: Profile }) {
  const { t } = useTranslation('business')
  const contact = contacts.filter((key) => profile[key])
  const links = platforms.filter((key) => profile[key])
  const productNames = profile.products.map((item) => item.name).filter(Boolean)

  return (
    <div className="space-y-4 wrap-anywhere sm:space-y-5">
      <BusinessIdentity profile={profile} />

      <div className="grid gap-4 @2xl:grid-cols-2 sm:gap-5">
        {(productNames.length > 0 || profile.description) && (
          <WorkspaceCard className="only:col-span-full" contentClassName="space-y-4 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-text-primary">
              <Store size={17} className="text-[var(--color-suite)]" aria-hidden />
              {t('info')}
            </h2>
            {productNames.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-text-secondary">{t('products')}</p>
                <div className="flex flex-wrap gap-1.5">
                  {productNames.map((name) => (
                    <Badge key={name} variant="neutral">
                      {name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {profile.description && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-text-body">
                {profile.description}
              </p>
            )}
          </WorkspaceCard>
        )}

        {contact.length > 0 && (
          <WorkspaceCard className="only:col-span-full" contentClassName="space-y-4 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-text-primary">
              <Phone size={17} className="text-[var(--color-suite)]" aria-hidden />
              {t('contact')}
            </h2>
            <dl className="divide-y divide-border-card">
              {contact.map((key) => {
                const Icon = contactIcons[key]
                return (
                  <div key={key} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-ds-sm bg-surface-shell text-text-secondary">
                      <Icon size={14} aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-xs font-medium text-text-secondary">{t(key)}</dt>
                      <dd className="whitespace-pre-line text-sm font-medium text-text-primary">
                        {profile[key]}
                      </dd>
                    </div>
                  </div>
                )
              })}
            </dl>
          </WorkspaceCard>
        )}
      </div>

      {links.length > 0 && (
        <WorkspaceCard contentClassName="space-y-3 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-text-primary">
            <Globe size={17} className="text-[var(--color-suite)]" aria-hidden />
            {t('social')}
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((key) => (
              <li key={key}>
                <a
                  href={socialUrl(profile[key])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-14 items-center justify-between gap-3 rounded-ds-md border border-border-card bg-surface px-3.5 py-2.5 text-sm transition-colors hover:border-[var(--color-suite)]/40 hover:bg-surface-shell"
                >
                  <span className="min-w-0">
                    <strong className="block capitalize text-text-primary">
                      {key === 'tiktok' ? 'TikTok' : key}
                    </strong>
                    <span className="block truncate text-xs text-text-secondary">
                      {profile[key]}
                    </span>
                  </span>
                  <ExternalLink
                    aria-hidden
                    size={15}
                    className="shrink-0 text-[var(--color-suite)]"
                  />
                </a>
              </li>
            ))}
          </ul>
        </WorkspaceCard>
      )}
    </div>
  )
}
