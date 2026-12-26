import { useId } from 'react'
import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useAppSession } from '@/app/providers/session-context'
import { APP_PATHS } from '@/app/router/paths'

export function UserMenu() {
  const panelId = useId()
  const { t } = useTranslation('common')
  const { session } = useAppSession()

  const accountName = session?.user.displayName ?? t('account')

  return (
    <>
      <button
        type="button"
        aria-label={t('account')}
        popoverTarget={panelId}
        className="inline-grid min-h-9 min-w-9 place-items-center rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface)] hover:bg-[var(--pale)]"
      >
        <UserRound className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>

      <div
        id={panelId}
        popover="auto"
        className="fixed inset-[auto_auto_112px_16px] m-0 rounded-ds-base border border-[var(--line)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--ink)] shadow-panel"
      >
        <strong className="block">{accountName}</strong>
        <Link to={APP_PATHS.home} className="mt-1 block text-[var(--blue-ink)] underline">
          {t('backHome')}
        </Link>
      </div>
    </>
  )
}
