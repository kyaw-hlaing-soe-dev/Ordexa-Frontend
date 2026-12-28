import { getYangonDateKey } from '@/shared/lib/date'
import type { AiUsageRecord } from '../types/admin'
export function since(period: string) {
  const today = getYangonDateKey(new Date())
  if (period === 'month') return today.slice(0, 8) + '01'
  const days = ({ today: 1, last7: 7, last90: 90 } as Record<string, number>)[period] ?? 30
  return new Date(Date.parse(today) - (days - 1) * 86400000).toISOString().slice(0, 10)
}
export function totals(rows: AiUsageRecord[]) {
  const sum = (key: 'requests' | 'input' | 'output' | 'failed' | 'cents') =>
    rows.reduce((n, r) => n + (r[key] ?? 0), 0)
  return {
    requests: sum('requests'),
    input: rows.length && rows.every((r) => r.input !== null) ? sum('input') : '—',
    output: rows.length && rows.every((r) => r.output !== null) ? sum('output') : '—',
    failed: sum('failed'),
    cost:
      !rows.length || rows.some((r) => r.cents === null)
        ? '—'
        : '$' + (sum('cents') / 100).toFixed(2),
  }
}
