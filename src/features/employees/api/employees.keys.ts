export const employeeKeys = {
  all: (businessId: string) => ['businesses', businessId, 'employees'] as const,
}
