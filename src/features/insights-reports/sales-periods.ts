import type { SalesOverviewChartPoint } from './sales-overview.types'
export type Period = 'day' | 'week' | 'month'

// The report already supplies Yangon calendar dates. UTC arithmetic keeps the browser's timezone out of grouping.
export function groupSales(points: SalesOverviewChartPoint[], period: Period) {
  const groups = new Map<string, { date: string; end: string; sales: number }>()
  for (const point of points) {
    const date = new Date(point.date + 'T00:00:00Z')
    if (period === 'week') date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7))
    const key = period === 'month' ? point.date.slice(0, 7) : date.toISOString().slice(0, 10)
    const current = groups.get(key)
    if (current) {
      current.end = point.date
      current.sales += point.sales
    } else groups.set(key, { ...point, end: point.date })
  }
  return [...groups.values()]
}
