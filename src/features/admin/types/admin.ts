import { z } from 'zod'
export const roles = ['SUPER_ADMIN', 'SUPPORT_ADMIN', 'VIEWER'] as const
export const features = ['analyst', 'planner', 'assistant'] as const
export const categories = ['fashion', 'beauty', 'food', 'electronics', 'home', 'other'] as const
const quota = z.int().min(0).max(10000000)
export const limitsSchema = z.object({
  monthly: quota,
  analyst: quota,
  planner: quota,
  assistant: quota,
  enabled: z.boolean(),
})
const businessLimitsSchema = z.object({
  monthly: quota,
  enabled: z.boolean(),
  analyst: quota.optional(),
  planner: quota.optional(),
  assistant: quota.optional(),
})
export const settingsSchema = z.object({
  name: z.string().trim().min(1).max(60),
  language: z.enum(['my', 'en']),
  currency: z.literal('MMK'),
  timezone: z.literal('Asia/Yangon'),
  registration: z.boolean(),
  defaultActive: z.boolean(),
  defaults: limitsSchema,
  analyst: z.boolean(),
  planner: z.boolean(),
  assistant: z.boolean(),
})
const identity = z.object({ id: z.string(), name: z.string(), active: z.boolean() })
const user = identity.extend({ email: z.email().nullable(), last: z.iso.datetime().optional() })
const shop = identity.extend({
  owner: z.string(),
  phone: z.string(),
  joined: z.iso.datetime(),
  category: z.enum(categories),
  limits: businessLimitsSchema.optional(),
})
const access = z.object({
  user: z.string(),
  role: z.enum(roles),
  active: z.boolean().optional(),
})
export const actions = [
  'suspend',
  'activate',
  'grant',
  'role',
  'revoke',
  'limits',
  'settings',
  'registered',
  'reset',
] as const
const log = z.object({
  id: z.string(),
  actor: z.string(),
  target: z.string(),
  kind: z.enum(['business', 'user', 'platform']),
  action: z.enum(actions),
  at: z.iso.datetime(),
  success: z.boolean(),
  reason: z.string(),
  changes: z.record(z.string(), z.tuple([z.string(), z.string()])),
})
export const dataSchema = z.object({
  created: z.iso.datetime(),
  users: z.array(user),
  shops: z.array(shop),
  admins: z.array(access),
  members: z.array(
    z.object({ shop: z.string(), user: z.string(), role: z.enum(['OWNER', 'MANAGER', 'STAFF']) }),
  ),
  logs: z.array(log),
  settings: settingsSchema,
})
export type AdminData = z.infer<typeof dataSchema>
export type PlatformAdmin = z.infer<typeof access>
export type AdminUser = z.infer<typeof user>
export type AdminBusiness = z.infer<typeof shop>
export type AdminAuditLog = z.infer<typeof log>
export type AiUsageLimit = z.infer<typeof limitsSchema>
export type PlatformSettings = z.infer<typeof settingsSchema>
export type BusinessMember = AdminData['members'][number]
export type AdminPermission = 'manage' | 'support' | 'read'
export type Change =
  | { type: 'suspend' | 'activate'; kind: 'user' | 'business'; id: string; reason: string }
  | { type: 'grant' | 'role'; id: string; role: PlatformAdmin['role'] }
  | { type: 'revoke'; id: string }
  | { type: 'limits'; id: string; value: AiUsageLimit }
  | { type: 'settings'; value: PlatformSettings }
  | { type: 'reset' }
export interface AiUsageRecord {
  shop: string
  day: string
  feature: (typeof features)[number]
  requests: number
  failed: number
  input: number | null
  output: number | null
  cents: number | null
}
export const aiUsageRecordSchema = z.object({
  shop: z.string(),
  day: z.iso.date(),
  feature: z.enum(['analyst', 'planner', 'assistant']),
  requests: z.int().min(0),
  failed: z.int().min(0),
  input: z.int().min(0).nullable(),
  output: z.int().min(0).nullable(),
  cents: z.int().min(0).nullable(),
})
export const usageFeaturesSchema = z.array(z.enum(features))
export const monthlyUsageSchema = z.array(
  z.object({ businessId: z.string(), requestsUsed: z.int().min(0) }),
)
export interface AdminOverview {
  businesses: number
  users: number
  requests: number
  suspended: number
}
