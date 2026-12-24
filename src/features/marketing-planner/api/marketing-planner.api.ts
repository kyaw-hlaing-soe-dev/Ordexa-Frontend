import { z } from 'zod'
import { apiClient } from '@/shared/api/client'

const savedPlanSchema = z.object({
  id: z.string(),
  businessId: z.string(),
  title: z.string(),
  status: z.enum(['DRAFT', 'APPROVED', 'ARCHIVED']),
  payload: z.record(z.string(), z.unknown()),
  evidence: z.unknown().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type SavedMarketingPlan = z.infer<typeof savedPlanSchema>

export async function getSavedMarketingPlans(businessId: string, signal?: AbortSignal) {
  const response = await apiClient.get<{ data: unknown[] }>(
    `/businesses/${encodeURIComponent(businessId)}/marketing-planner/plans`,
    { signal },
  )
  const plans = z.array(savedPlanSchema).parse(response.data)
  if (plans.some((plan) => plan.businessId !== businessId))
    throw new Error('Marketing plan response scope did not match the request.')
  return plans
}
