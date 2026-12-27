import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ArrowLeft, ShieldAlert } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'

export function ForbiddenPage() {
  const { t } = useTranslation('common')

  useEffect(() => {
    document.title = `${t('forbiddenTitle')} · Ordexa`
  }, [t])

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-surface-shell p-6 text-center">
      <div className="w-full max-w-md rounded-ds-xl border border-border-card bg-surface p-8 shadow-panel">
        <span
          aria-hidden="true"
          className="mx-auto mb-4 inline-flex size-11 items-center justify-center rounded-ds-lg bg-rose-50 text-danger"
        >
          <ShieldAlert className="size-5" />
        </span>
        <h1 className="type-page">{t('forbiddenTitle')}</h1>
        <p className="mt-2 type-secondary">{t('forbiddenDescription')}</p>
        <Button asChild variant="outline" className="mt-6">
          <Link to="/">
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t('backHome')}
          </Link>
        </Button>
      </div>
    </main>
  )
}
