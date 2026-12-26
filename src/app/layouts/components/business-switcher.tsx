import { Store } from 'lucide-react'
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

  const shopLabel = activeBusiness?.name ?? t('shop')

  return (
    <div className="flex items-center gap-2 font-semibold text-[var(--color-text-body)]">
      <Store className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      <span>{shopLabel}</span>
      <small className="text-xs font-medium text-[var(--color-muted-text)]">
        {activeBusiness?.currency ?? t('currency')}
      </small>
    </div>
  )
}
