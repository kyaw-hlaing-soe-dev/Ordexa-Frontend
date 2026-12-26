import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { employeesApi } from '../api/employees.api'
import { employeeKeys } from '../api/employees.keys'

export function useEmployees(businessId: string) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: employeeKeys.all(businessId),
    queryFn: () => employeesApi.list(businessId),
    enabled: Boolean(businessId),
    retry: false,
  })
  const mutation = useMutation({
    mutationFn: ({
      memberId,
      change,
    }: {
      memberId: string
      change: { role?: 'MANAGER' | 'STAFF'; status?: 'ACTIVE' | 'SUSPENDED' }
    }) => employeesApi.update(businessId, memberId, change),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employeeKeys.all(businessId) }),
  })
  const invitations = useQuery({
    queryKey: employeeKeys.invitations(businessId),
    queryFn: () => employeesApi.invitations(businessId),
    enabled: Boolean(businessId),
    retry: false,
  })
  const inviteMutation = useMutation({
    mutationFn: (input: { email: string; role: 'MANAGER' | 'STAFF' }) =>
      employeesApi.invite(businessId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: employeeKeys.invitations(businessId) }),
  })
  const revokeInvitationMutation = useMutation({
    mutationFn: (invitationId: string) => employeesApi.revokeInvitation(businessId, invitationId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: employeeKeys.invitations(businessId) }),
  })
  return { query, mutation, invitations, inviteMutation, revokeInvitationMutation }
}
