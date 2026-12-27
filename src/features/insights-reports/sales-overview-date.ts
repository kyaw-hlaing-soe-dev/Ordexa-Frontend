import { DEFAULT_TIMEZONE } from '@/shared/constants/app.constants'
import type {
  SalesDateBounds,
  SalesDatePreset,
  SalesDateRange,
  SalesOverviewTransaction,
} from './sales-overview.types'

export function isSalesDatePreset(value: string | null): value is SalesDatePreset {
  return ['today', 'rolling7', 'rolling30', 'week', 'month', 'quarter', 'year', 'custom'].includes(
    value ?? '',
  )
}

export function normalizeSalesDatePreset(value: string | null): SalesDatePreset | null {
  if (value === 'last7Days') return 'week'
  if (value === 'thisMonth') return 'month'
  if (value === 'thisYear') return 'year'
  return isSalesDatePreset(value) ? value : null
}

export function getYangonDateKey(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: DEFAULT_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const year = parts.find((part) => part.type === 'year')?.value ?? '1970'
  const month = parts.find((part) => part.type === 'month')?.value ?? '01'
  const day = parts.find((part) => part.type === 'day')?.value ?? '01'
  return `${year}-${month}-${day}`
}

function addDays(dateKey: string, amount: number): string {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + amount)).toISOString().slice(0, 10)
}

function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10) === value
}

export function resolveSalesDateBounds(
  range: SalesDateRange,
  now: Date = new Date(),
): SalesDateBounds | null {
  if (range.preset === 'custom') {
    if (!isDateKey(range.startDate) || !isDateKey(range.endDate) || range.startDate > range.endDate)
      return null
    return { startDate: range.startDate, endDate: range.endDate }
  }

  const today = getYangonDateKey(now)
  if (range.preset === 'today') return { startDate: today, endDate: today }
  if (range.preset === 'rolling7' || range.preset === 'rolling30')
    return { startDate: addDays(today, range.preset === 'rolling7' ? -6 : -29), endDate: today }
  if (range.preset === 'week') {
    const [year, month, day] = today.split('-').map(Number)
    const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
    const daysSinceMonday = (dayOfWeek + 6) % 7
    return { startDate: addDays(today, -daysSinceMonday), endDate: today }
  }
  if (range.preset === 'month') return { startDate: `${today.slice(0, 7)}-01`, endDate: today }
  if (range.preset === 'quarter') {
    const [year, month] = today.split('-').map(Number)
    const quarterStartMonth = Math.floor((month - 1) / 3) * 3 + 1
    return {
      startDate: `${year}-${String(quarterStartMonth).padStart(2, '0')}-01`,
      endDate: today,
    }
  }
  return { startDate: `${today.slice(0, 4)}-01-01`, endDate: today }
}

export function getCustomDateRangeError(range: SalesDateRange) {
  if (range.preset !== 'custom') return null
  if (!range.startDate || !range.endDate) return 'incomplete'
  if (!isDateKey(range.startDate) || !isDateKey(range.endDate) || range.startDate > range.endDate)
    return 'invalid'
  return null
}

export function filterSalesTransactions(
  transactions: readonly SalesOverviewTransaction[],
  range: SalesDateRange,
  now: Date = new Date(),
): SalesOverviewTransaction[] {
  const bounds = resolveSalesDateBounds(range, now)
  if (!bounds) return []

  return transactions.filter((transaction) => {
    const dateKey = getYangonDateKey(transaction.createdAt)
    return dateKey >= bounds.startDate && dateKey <= bounds.endDate
  })
}

// Both endpoints are inclusive Yangon dates.
export function previousPeriod({ startDate, endDate }: SalesDateBounds): SalesDateBounds {
  const days = 1 + (Date.parse(endDate) - Date.parse(startDate)) / 86400000
  return { startDate: addDays(startDate, -days), endDate: addDays(startDate, -1) }
}
