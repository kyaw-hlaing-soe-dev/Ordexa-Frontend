import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { OrdexaLogo } from '@/shared/components/ordexa-logo'

export function NotFoundPage() {
  const { t } = useTranslation('common')

  useEffect(() => {
    document.title = `${t('notFoundTitle')} · Ordexa`
  }, [t])

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-surface-shell p-6 text-center">
      <div className="w-full max-w-md rounded-ds-xl border border-border-card bg-surface p-8 shadow-panel">
        <div className="mb-5 flex justify-center">
          <OrdexaLogo />
        </div>
        <h1 className="type-page">{t('notFoundTitle')}</h1>
        <p className="mt-2 type-secondary">{t('errorDescription')}</p>
        <Button asChild className="mt-6">
          <Link to="/">
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t('backHome')}
          </Link>
        </Button>
      </div>
    </main>
  )
}
