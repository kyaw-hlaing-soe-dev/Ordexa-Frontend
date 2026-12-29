import { useTranslation } from 'react-i18next'
import { useAppSession } from '@/app/providers/session-context'
import { appConfig } from '@/app/config/app.config'

interface BusinessSwitcherProps {
  businessId: string
}

export function BusinessSwitcher({ businessId }: BusinessSwitcherProps) {
  const { t } = useTranslation('common')
  const { session } = useAppSession()

  const activeBusiness = appConfig.isDemoWorkspace(businessId)
    ? null
    : session?.businesses.find((item) => item.id === businessId)

  if (!activeBusiness) return null
  const shopLabel = activeBusiness.name

  return (
    <div className="flex min-w-0 items-center gap-2 text-sm text-text-secondary">
      <span className="max-w-32 truncate" title={shopLabel}>
        {shopLabel}
      </span>
      <small className="text-xs font-medium text-[var(--color-muted-text)]">
        {activeBusiness?.currency ?? t('currency')}
      </small>
    </div>
  )
}
