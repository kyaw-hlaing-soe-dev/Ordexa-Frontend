import type { BusinessSummary } from '@/features/auth'

export function getBusinessForOrganization(
  businesses: BusinessSummary[],
  organizationId: string | null | undefined,
): BusinessSummary | undefined {
  if (!organizationId) return undefined
  return businesses.find((business) => business.organizationId === organizationId)
}
