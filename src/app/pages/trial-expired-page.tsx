import { useTranslation } from 'react-i18next'
import { OnboardingLayout } from '@/app/layouts/onboarding-layout'
import { Card, CardContent, CardDescription, CardHeader } from '@/shared/components/ui/card'

export function TrialExpiredPage() {
  const { t } = useTranslation('auth')

  return (
    <OnboardingLayout>
      <Card className="w-full max-w-xl rounded-ds-xl">
        <CardHeader>
          <h1 className="type-page">{t('shopAccessUnavailableTitle')}</h1>
          <CardDescription>{t('shopAccessUnavailable')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[var(--color-muted-text)]">
          <p>{t('shopAccessUnavailableHelp')}</p>
        </CardContent>
      </Card>
    </OnboardingLayout>
  )
}
