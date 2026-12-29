import type { Language } from '@/shared/types/common.types'
import { useAppSession } from '../../providers/session-context'
import { UserMenu } from './user-menu'

interface SidebarControlsProps {
  lang: Language
  onToggleLanguage: () => void
}
export function SidebarControls({ lang, onToggleLanguage }: SidebarControlsProps) {
  const { accountControls } = useAppSession()
  return (
    <div className="w-[272px] max-md:w-full shrink-0 border-t border-border-card bg-surface px-3 py-3">
      <div className="flex flex-wrap items-center gap-2">
        {accountControls ?? <UserMenu />}
        <button
          type="button"
          onClick={onToggleLanguage}
          lang={lang === 'en' ? 'my' : 'en'}
          className="ml-auto inline-grid min-h-10 min-w-9 place-items-center rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface)] px-3 py-1.5 text-sm font-medium leading-[1.65] text-text-body transition-colors hover:bg-[var(--color-row-hover)]"
        >
          {lang === 'en' ? 'မြန်မာ' : 'English'}
        </button>
      </div>
    </div>
  )
}
