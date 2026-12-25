import { apiClient } from '@/shared/api/client'

export type Employee = {
  id: string
  userId: string
  name: string
  email: string | null
  role: 'OWNER' | 'MANAGER' | 'STAFF'
  status: 'ACTIVE' | 'SUSPENDED'
  joinedAt: string
}

const base = (businessId: string) => '/businesses/' + businessId + '/members'

export const employeesApi = {
  async list(businessId: string) {
    return (await apiClient.get<{ data: Employee[] }>(base(businessId))).data
  },
  async update(
    businessId: string,
    memberId: string,
    change: { role?: 'MANAGER' | 'STAFF'; status?: 'ACTIVE' | 'SUSPENDED' },
  ) {
    return (await apiClient.patch<{ data: Employee }>(base(businessId) + '/' + memberId, change))
      .data
  },
}
