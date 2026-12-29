import { type ReactNode, createContext, useContext } from 'react'
import type { SessionData } from '@/features/auth'

export interface SessionContextValue {
  accountControls?: ReactNode
  session: SessionData | null
  isLoading: boolean
  activeBusinessId: string | null
  switchBusiness: (nextBusinessId: string) => Promise<void>
  clearSession: () => Promise<void>
}

export const SessionContext = createContext<SessionContextValue | null>(null)

export function useAppSession(): SessionContextValue {
  const ctx = useContext(SessionContext)
  if (!ctx) {
    throw new Error('useAppSession must be used within SessionProvider')
  }
  return ctx
}
