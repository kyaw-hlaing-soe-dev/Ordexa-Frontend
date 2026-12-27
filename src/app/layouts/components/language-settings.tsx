import { useTranslation } from 'react-i18next'
import { useLanguage } from '@/app/providers/language-context'

export function LanguageSettings() {
  const { lang, setLanguage } = useLanguage()
  const { t } = useTranslation('common')

  return (
    <section className="rounded-ds-lg border border-border-card bg-surface p-5 shadow-panel md:p-6">
      <fieldset className="space-y-4">
        <div className="space-y-1">
          <legend className="text-base font-semibold text-text-primary">
            {t('displayLanguage')}
          </legend>
          <p className="type-secondary">{t('languagePreferenceHint')}</p>
        </div>
        <div className="grid gap-3 sm:max-w-lg sm:grid-cols-2">
          {(
            [
              { code: 'my', label: 'မြန်မာ', hint: 'Myanmar Unicode' },
              { code: 'en', label: 'English', hint: 'English UI' },
            ] as const
          ).map(({ code, label, hint }) => (
            <label
              key={code}
              lang={code}
              className="flex min-h-14 cursor-pointer items-center gap-3 rounded-ds-md border border-border-card bg-surface px-4 py-3 text-text-body transition-colors hover:bg-surface-shell has-checked:border-[var(--color-suite)] has-checked:bg-brand-soft has-checked:text-text-primary"
            >
              <input
                type="radio"
                name="display-language"
                value={code}
                checked={lang === code}
                onChange={() => setLanguage(code)}
                className="size-4 shrink-0 accent-[var(--color-suite)]"
              />
              <span className="min-w-0 space-y-1">
                <span className="block text-sm font-semibold leading-[1.7]">{label}</span>
                <span className="block text-xs leading-normal text-text-secondary" lang="en">
                  {hint}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  )
}
