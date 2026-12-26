import {
  DEFAULT_CURRENCY,
  DEFAULT_LANGUAGE,
  DEFAULT_TIMEZONE,
  DEMO_BUSINESS_ID,
  isDemoWorkspace,
} from '@/shared/constants/app.constants'
import type { Language } from '@/shared/types/common.types'

export const appConfig = {
  defaultLanguage: DEFAULT_LANGUAGE as Language,
  supportedLanguages: ['my', 'en'] as const satisfies readonly Language[],
  defaultCurrency: DEFAULT_CURRENCY,
  defaultTimezone: DEFAULT_TIMEZONE,
  demoBusinessId: DEMO_BUSINESS_ID,
  isDemoWorkspace,
} as const
