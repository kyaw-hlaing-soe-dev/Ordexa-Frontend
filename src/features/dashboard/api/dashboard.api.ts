import { apiClient } from '@/shared/api/client'
import type { Period, Summary, Task, StockItem, RecentOrder } from '../dashboard.types'
type Snapshot = {
  period: Period
  summary: Summary
  tasks: Task[]
  stock: StockItem[]
  orders: RecentOrder[]
}
export async function readDashboard(id: string, period: Period, signal: AbortSignal) {
  const { data } = await apiClient.get<{ data: Snapshot }>(
    '/businesses/' + id + '/dashboard?period=' + period,
    { signal },
  )
  if (data.period !== period) throw Error('Unexpected dashboard period')
  return data
}
