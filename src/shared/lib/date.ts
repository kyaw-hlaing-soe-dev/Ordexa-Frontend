import { DEFAULT_TIMEZONE } from '@/shared/constants/app.constants'
import type { Language } from '@/shared/types/common.types'

export function formatYangonDate(
  value: Date | string,
  lang: Language = 'en',
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = typeof value === 'string' ? new Date(value) : value
  const locale = lang === 'my' ? 'my-MM' : 'en-US'

  return new Intl.DateTimeFormat(locale, {
    timeZone: DEFAULT_TIMEZONE,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(date)
}

export function formatYangonDateTime(value: Date | string, lang: Language = 'en'): string {
  return formatYangonDate(value, lang, {
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Keep Myanmar numerals on browsers without Myanmar month and weekday names. */
export function formatWorkspaceDate(
  value: Date | string,
  lang: Language,
  style: 'full' | 'short' | 'axis' = 'short',
) {
  const date = typeof value === 'string' ? new Date(value) : value
  if (lang === 'my' && !Intl.DateTimeFormat.supportedLocalesOf('my-MM').length) {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: DEFAULT_TIMEZONE,
      numberingSystem: 'mymr',
      day: 'numeric',
      month: 'numeric',
      year: style === 'axis' ? undefined : 'numeric',
    }).format(date)
  }
  if (style === 'full') return formatYangonDate(date, lang, { weekday: 'long', month: 'long' })
  return formatYangonDate(date, lang, style === 'axis' ? { year: undefined } : undefined)
}

const dayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: DEFAULT_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function getYangonDateKey(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value
  const parts = dayFormatter.formatToParts(date)

  const year = parts.find((part) => part.type === 'year')?.value ?? '1970'
  const month = parts.find((part) => part.type === 'month')?.value ?? '01'
  const day = parts.find((part) => part.type === 'day')?.value ?? '01'
  return `${year}-${month}-${day}`
}

export function addDays(dateKey: string, amount: number): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + amount)).toISOString().slice(0, 10)
}

export function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10) === value
}
