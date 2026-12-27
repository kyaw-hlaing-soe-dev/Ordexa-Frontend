import { OrdexaLogo } from '@/shared/components/ordexa-logo'
import type { ReactNode } from 'react'

export function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--color-surface-shell)] p-4 sm:p-6">
      <div className="w-full max-w-xl">
        <div className="mb-6 flex items-center justify-center gap-3 text-xl font-bold tracking-tight text-text-primary">
          <OrdexaLogo />
          <span>Ordexa</span>
        </div>
        {children}
      </div>
    </div>
  )
}
