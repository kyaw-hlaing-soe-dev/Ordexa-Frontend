import { z } from 'zod'
import { apiClient } from '@/shared/api/client'
import type { PerformanceData, Period } from '../types/performance.types'

const countsSchema = z.object({
  views: z.number().int().nonnegative().nullable(),
  likes: z.number().int().nonnegative().nullable(),
  comments: z.number().int().nonnegative().nullable(),
  shares: z.number().int().nonnegative().nullable(),
})
const reportSchema = z.object({
  totals: countsSchema,
  previous: countsSchema.optional(),
  daily: z.array(countsSchema.extend({ date: z.string() })),
  videos: z.array(
    countsSchema.extend({
      id: z.string(),
      title: z.string(),
      publishedAt: z.string(),
      thumbnail: z.string().optional(),
      url: z.string().optional(),
      format: z.string().optional(),
    }),
  ),
})
const evidenceSchema = z.array(
  z.object({
    source: z.string(),
    url: z.url({ protocol: /^https$/ }).optional(),
    observedAt: z.string().optional(),
    note: z.string().max(500).optional(),
  }),
)
const performanceSchema = z.object({
  businessId: z.string(),
  period: z.enum(['today', 'week', 'days30', 'month']),
  status: z.enum(['unavailable', 'available_unverified']),
  account: z.string().nullable(),
  report: reportSchema.nullable(),
  evidence: evidenceSchema,
  verification: z.literal('not_verified'),
})

export async function getPerformance(
  businessId: string,
  period: Period,
  signal?: AbortSignal,
): Promise<PerformanceData> {
  const response = await apiClient.get<{ data: unknown }>(
    `/businesses/${encodeURIComponent(businessId)}/performance?period=${period}`,
    { signal },
  )
  const result = performanceSchema.parse(response.data)
  if (result.businessId !== businessId || result.period !== period)
    throw new Error('Performance response scope did not match the request.')
  return {
    businessId,
    account: result.account,
    verification: result.verification,
    evidence: result.evidence,
    periods: {
      [period]: result.report ? { status: 'ready', report: result.report } : { status: 'empty' },
    },
  }
}
