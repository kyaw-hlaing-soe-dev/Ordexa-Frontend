import { OrdexaLogo } from '@/shared/components/ordexa-logo'

export function BrandMark() {
  return (
    <a
      href="#top"
      className="brand-mark inline-flex shrink-0 items-center gap-2.5 text-xl font-bold tracking-tight text-text-body"
      lang="en"
      aria-label="Odexa"
    >
      <OrdexaLogo />
      <span aria-hidden="true">Odexa</span>
    </a>
  )
}
