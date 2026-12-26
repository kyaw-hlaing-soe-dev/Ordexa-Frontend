import { apiClient } from '@/shared/api/client'
import { isDemoWorkspace } from '@/shared/constants/app.constants'

export interface CustomerRow {
  id: string
  name: string
  phone: string | null
  address: string | null
  createdAt: string
}

export interface CustomerPage {
  items: CustomerRow[]
  page: number
  pageSize: number
  total: number
}

const business = (id: string) => '/businesses/' + encodeURIComponent(id) + '/customers'

export async function listCustomers(id: string, search = '', page = 1, pageSize = 50) {
  if (isDemoWorkspace(id)) return (await import('./customer-preview')).list(search, page, pageSize)
  const q = new URLSearchParams()
  if (search.trim()) q.set('q', search.trim())
  if (page !== 1) q.set('page', String(page))
  if (pageSize !== 50) q.set('pageSize', String(pageSize))
  const suffix = q.size ? '?' + q.toString() : ''
  return (await apiClient.get<{ data: CustomerPage }>(business(id) + suffix)).data
}

export async function deleteCustomer(id: string, customerId: string) {
  if (isDemoWorkspace(id)) return (await import('./customer-preview')).remove(customerId)
  return (
    await apiClient.delete<{ data: { id: string } }>(
      business(id) + '/' + encodeURIComponent(customerId),
    )
  ).data
}

export async function downloadCustomerExport(id: string) {
  const blob = isDemoWorkspace(id)
    ? (await import('./customer-preview')).csv()
    : await apiClient.get<Blob>(business(id) + '/export.csv', {
        responseType: 'blob',
      })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'customers.csv'
  anchor.click()
  URL.revokeObjectURL(url)
}
