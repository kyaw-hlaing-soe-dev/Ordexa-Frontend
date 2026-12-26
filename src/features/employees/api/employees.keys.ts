export const employeeKeys = {
  all: (businessId: string) => ['businesses', businessId, 'employees'] as const,
  invitations: (businessId: string) => ['businesses', businessId, 'employee-invitations'] as const,
}
