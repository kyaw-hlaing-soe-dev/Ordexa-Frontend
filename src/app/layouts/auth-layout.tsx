import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useLanguage } from '@/app/providers/language-context'
import { APP_PATHS } from '@/app/router/paths'
import { OrdexaLogo } from '@/shared/components/ordexa-logo'

export function AuthLayout({ children }: { children: ReactNode }) {
  const { lang, toggleLanguage } = useLanguage()

  return (
    <div className="flex min-h-dvh flex-col bg-surface-shell text-[var(--color-text-body)]">
      <header className="flex items-center justify-between border-b border-border-card bg-surface px-6 py-3.5">
        <Link
          to={APP_PATHS.home}
          className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-text-primary"
        >
          <OrdexaLogo />
          <span>Ordexa</span>
        </Link>
        <button
          type="button"
          onClick={toggleLanguage}
          lang={lang === 'en' ? 'my' : 'en'}
          className="min-h-9 rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface)] px-3 py-1.5 text-sm font-medium text-text-body transition-colors hover:bg-[var(--color-row-hover)]"
        >
          {lang === 'en' ? 'မြန်မာ' : 'English'}
        </button>
      </header>
      <main className="flex flex-1 items-center justify-center p-4 sm:p-6">{children}</main>
    </div>
  )
}
