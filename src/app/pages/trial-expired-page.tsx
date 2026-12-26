import { useTranslation } from 'react-i18next'
import { useLanguage } from '@/app/providers/language-context'
import { OnboardingLayout } from '@/app/layouts/onboarding-layout'
import { Card, CardContent, CardDescription, CardHeader } from '@/shared/components/ui/card'

export function TrialExpiredPage({ trialEndsAt }: { trialEndsAt: string }) {
  const { t } = useTranslation('auth')
  const { lang } = useLanguage()
  const date = new Intl.DateTimeFormat(lang === 'my' ? 'my-MM' : 'en', {
    dateStyle: 'long',
    timeZone: 'Asia/Yangon',
  }).format(new Date(trialEndsAt))

  return (
    <OnboardingLayout>
      <Card className="w-full max-w-xl rounded-ds-xl">
        <CardHeader>
          <h1 className="type-page">{t('trialExpiredTitle')}</h1>
          <CardDescription>{t('trialExpiredDate', { date })}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-[var(--color-muted-text)]">
          <p>{t('trialExpiredBody')}</p>
          <p>{t('trialRenewalHint')}</p>
        </CardContent>
      </Card>
    </OnboardingLayout>
  )
}
