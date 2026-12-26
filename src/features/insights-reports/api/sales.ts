import { apiClient } from '@/shared/api/client'
import type { operations } from '@/shared/api/generated/schema'
export type SalesReport =
  operations['salesOverview']['responses'][200]['content']['application/json']['data']
export type Filter = { from: string; to: string; search: string }
export async function fetchSales(
  shop: string,
  filter: Filter,
  page?: number,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams(filter)
  if (page) params.set('page', String(page))
  const url =
    '/businesses/' +
    encodeURIComponent(shop) +
    '/sales-overview' +
    (page ? '' : '/export') +
    '?' +
    params
  return (await apiClient.get<{ data: SalesReport }>(url, { signal })).data
}
