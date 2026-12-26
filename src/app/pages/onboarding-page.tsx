import { Link } from 'react-router'
import { useLanguage } from '@/app/providers/language-context'
import { OnboardingLayout } from '@/app/layouts/onboarding-layout'
import { APP_PATHS } from '@/app/router/paths'
import { Button } from '@/shared/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader } from '@/shared/components/ui/card'

interface OnboardingPageProps {
  organizationName?: string
  onRetry?: () => void
}

export function OnboardingPage({ organizationName, onRetry }: OnboardingPageProps) {
  const { lang } = useLanguage()
  const my = lang === 'my'

  if (onRetry) {
    return (
      <OnboardingLayout>
        <Card className="rounded-ds-xl">
          <CardHeader>
            <h1 className="type-page">{my ? 'လုပ်ငန်းခွင်ကို ချိတ်ဆက်နေသည်' : 'Finish workspace setup'}</h1>
            <CardDescription>
              {my
                ? organizationName
                  ? `${organizationName} အတွက် Ordexa ဆိုင်ကို ရှာမတွေ့ပါ။`
                  : 'ဤအကောင့်နှင့် Ordexa ဆိုင် ချိတ်ဆက်မထားပါ။'
                : organizationName
                  ? `No Ordexa shop is linked to ${organizationName} yet.`
                  : 'No Ordexa shop is linked to this account.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-[var(--color-muted-text)]">
              {my
                ? 'ဆိုင်ပိုင်ရှင်ထံမှ လုပ်ငန်းခွင်ဖိတ်ကြားချက် တောင်းဆိုပါ။'
                : 'Ask the shop owner to invite you to the organization.'}
            </p>
            <Button onClick={onRetry}>{my ? 'ထပ်စစ်မည်' : 'Check again'}</Button>
          </CardContent>
        </Card>
      </OnboardingLayout>
    )
  }

  return (
    <OnboardingLayout>
      <Card className="rounded-ds-xl">
        <CardHeader>
          <h1 className="type-page">
            {my ? 'Ordexa အဆင်သင့်မဖြစ်သေးပါ' : 'Ordexa is not configured yet'}
          </h1>
          <CardDescription>
            {my
              ? 'အကောင့်ဝင်ခြင်းကို ဖွင့်ရန် Clerk publishable key ကို စီစဉ်ပါ။'
              : 'Configure a Clerk publishable key to enable account sign-in.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to={APP_PATHS.login}>{my ? 'အကောင့်ဝင်မည်' : 'Sign in'}</Link>
          </Button>
        </CardContent>
      </Card>
    </OnboardingLayout>
  )
}
