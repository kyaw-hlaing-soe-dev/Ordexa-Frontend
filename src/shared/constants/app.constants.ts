export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 100
export const DEFAULT_CURRENCY = 'MMK'
export const DEFAULT_TIMEZONE = 'Asia/Yangon'
export const DEFAULT_LANGUAGE = 'my'
export const LANGUAGE_STORAGE_KEY = 'landing-language'
export const DEMO_BUSINESS_ID = 'demo'

/** Local/e2e demo workspace only — never active in production builds. */
export function isDemoWorkspace(businessId: string | undefined | null): boolean {
  return !import.meta.env.PROD && businessId === DEMO_BUSINESS_ID
}
