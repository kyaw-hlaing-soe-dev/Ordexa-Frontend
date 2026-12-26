import { useTranslation } from 'react-i18next'
import { useLanguage } from '@/app/providers/language-context'

export function LanguageSettings() {
  const { lang, setLanguage } = useLanguage()
  const { t } = useTranslation('common')

  return (
    <section className="rounded-ds-lg border border-border-card bg-surface p-panel md:p-6">
      <fieldset>
        <legend className="type-card">{t('displayLanguage')}</legend>
        <p className="type-secondary">{t('languagePreferenceHint')}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {(['my', 'en'] as const).map((code) => (
            <label
              key={code}
              lang={code}
              className="flex min-h-control cursor-pointer items-center gap-3 rounded-ds-md border border-border-card px-4 py-2 has-checked:border-text-primary has-checked:bg-surface-shell"
            >
              <input
                type="radio"
                name="display-language"
                value={code}
                checked={lang === code}
                onChange={() => setLanguage(code)}
                className="size-4 accent-text-primary"
              />
              {code === 'my' ? 'မြန်မာ' : 'English'}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  )
}
