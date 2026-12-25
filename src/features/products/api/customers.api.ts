import { apiClient } from '@/shared/api/client'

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
  const q = new URLSearchParams()
  if (search.trim()) q.set('q', search.trim())
  if (page !== 1) q.set('page', String(page))
  if (pageSize !== 50) q.set('pageSize', String(pageSize))
  const suffix = q.size ? '?' + q.toString() : ''
  return (await apiClient.get<{ data: CustomerPage }>(business(id) + suffix)).data
}

export async function createCustomer(
  id: string,
  input: { name: string; phone?: string; address?: string },
  idempotencyKey: string = crypto.randomUUID(),
) {
  return (await apiClient.post<{ data: CustomerRow }>(business(id), input, { idempotencyKey })).data
}

export async function updateCustomer(
  id: string,
  customerId: string,
  input: { name?: string; phone?: string | null; address?: string | null },
  idempotencyKey: string = crypto.randomUUID(),
) {
  return (
    await apiClient.patch<{ data: CustomerRow }>(
      business(id) + '/' + encodeURIComponent(customerId),
      input,
      { idempotencyKey },
    )
  ).data
}

export async function deleteCustomer(id: string, customerId: string) {
  return (
    await apiClient.delete<{ data: { id: string } }>(
      business(id) + '/' + encodeURIComponent(customerId),
    )
  ).data
}

export async function downloadCustomerExport(id: string) {
  const blob = await apiClient.get<Blob>(business(id) + '/export.csv', {
    responseType: 'blob',
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'customers.csv'
  anchor.click()
  URL.revokeObjectURL(url)
}
