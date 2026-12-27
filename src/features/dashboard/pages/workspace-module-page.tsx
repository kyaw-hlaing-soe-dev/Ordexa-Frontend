import { useTranslation } from 'react-i18next'
interface WorkspaceModulePageProps {
  title: string
}

export function WorkspaceModulePage({ title }: WorkspaceModulePageProps) {
  const { i18n } = useTranslation()
  return (
    <section aria-label={title}>
      <h1 className="type-page">{title}</h1>
      <div className="mt-4 rounded-ds-lg border border-[var(--color-border-card)] bg-[var(--color-surface)] p-6">
        {i18n.language.startsWith('my')
          ? 'ဤလုပ်ဆောင်ချက်ကို လောလောဆယ် အသုံးမပြုနိုင်ပါ။'
          : 'This feature is currently unavailable.'}
      </div>
    </section>
  )
}
