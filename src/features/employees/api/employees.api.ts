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

export type EmployeeInvitation = {
  id: string
  email: string
  role: 'MANAGER' | 'STAFF'
  status: 'pending'
  createdAt: string
  expiresAt: string
}

const businessBase = (businessId: string) => '/businesses/' + businessId
const base = (businessId: string) => businessBase(businessId) + '/members'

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
  async invitations(businessId: string) {
    return (
      await apiClient.get<{ data: EmployeeInvitation[] }>(businessBase(businessId) + '/invitations')
    ).data
  },
  async invite(businessId: string, input: { email: string; role: 'MANAGER' | 'STAFF' }) {
    return (
      await apiClient.post<{ data: EmployeeInvitation }>(
        businessBase(businessId) + '/invitations',
        input,
      )
    ).data
  },
  async revokeInvitation(businessId: string, invitationId: string) {
    return (
      await apiClient.delete<{ data: { id: string; status: 'revoked' } }>(
        businessBase(businessId) + '/invitations/' + invitationId,
      )
    ).data
  },
}
