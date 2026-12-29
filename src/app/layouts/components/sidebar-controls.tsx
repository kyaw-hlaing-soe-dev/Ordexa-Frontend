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
    <div className="w-[272px] shrink-0 border-t border-border-card bg-surface px-3 py-3 max-md:w-full">
      <div className="flex items-center gap-2">
        {accountControls ?? <UserMenu />}
        <button
          type="button"
          onClick={onToggleLanguage}
          lang={lang === 'en' ? 'my' : 'en'}
          className="nav-hidden-label ml-auto inline-grid min-h-9 min-w-9 shrink-0 place-items-center rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface)] px-3 py-1.5 text-sm font-medium leading-[1.65] text-text-body opacity-0 transition-all duration-150 hover:bg-[var(--color-row-hover)] [@media(hover:none)]:opacity-100 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 max-md:opacity-100"
        >
          {lang === 'en' ? 'မြန်မာ' : 'English'}
        </button>
      </div>
    </div>
  )
}
