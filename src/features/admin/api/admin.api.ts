import { apiClient } from '@/shared/api/client'
import {
  aiUsageRecordSchema,
  dataSchema,
  monthlyUsageSchema,
  usageFeaturesSchema,
  type AdminData,
  type AiUsageRecord,
  type Change,
} from '../types/admin'

interface Envelope<T> {
  data: T
}

const read = async <T>(path: string) => apiClient.get<Envelope<T>>('/admin/' + path)

export interface AdminSnapshot {
  data: AdminData
  currentUserId: string
  usage: AiUsageRecord[]
  usageAvailable: boolean
  usageFeatures: readonly ('analyst' | 'planner' | 'assistant')[]
  monthlyUsage: Record<string, number> | null
  usageTruncated: boolean
}

export const adminApi = {
  async me() {
    return read<{ userId: string; displayName: string; role: string }>('me')
  },
  async snapshot(): Promise<AdminSnapshot> {
    const [me, users, businesses, memberships, administrators, auditLogs, settings, usage] =
      await Promise.all([
        read<{ userId: string; displayName: string; role: string }>('me'),
        read<AdminData['users']>('users'),
        read<AdminData['shops']>('businesses'),
        read<AdminData['members']>('memberships'),
        read<AdminData['admins']>('administrators'),
        read<AdminData['logs']>('audit-logs'),
        read<AdminData['settings']>('settings'),
        read<AiUsageRecord[]>('ai-usage'),
      ])
    const data = dataSchema.parse({
      created: new Date().toISOString(),
      users: users.data,
      shops: businesses.data,
      members: memberships.data,
      admins: administrators.data,
      logs: auditLogs.data,
      settings: settings.data,
    })
    const usageResponse = usage as typeof usage & {
      available?: boolean
      features?: string[]
      monthly?: { businessId: string; requestsUsed: number }[]
      truncated?: boolean
    }
    const monthlyUsage = monthlyUsageSchema.parse(usageResponse.monthly ?? [])
    return {
      data,
      currentUserId: me.data.userId,
      usage: aiUsageRecordSchema.array().parse(usage.data),
      usageAvailable: usageResponse.available ?? false,
      usageFeatures: usageFeaturesSchema.parse(usageResponse.features ?? []),
      monthlyUsage: Object.fromEntries(
        monthlyUsage.map((period) => [period.businessId, period.requestsUsed]),
      ),
      usageTruncated: usageResponse.truncated ?? false,
    }
  },
  async change(command: Change): Promise<AdminSnapshot> {
    switch (command.type) {
      case 'suspend':
      case 'activate': {
        const action = command.type === 'suspend' ? 'suspend' : 'activate'
        const path =
          command.kind === 'business'
            ? `businesses/${command.id}/${action}`
            : `users/${command.id}/${action}`
        if (action === 'suspend') await apiClient.post('/admin/' + path, { reason: command.reason })
        else await apiClient.post('/admin/' + path)
        break
      }
      case 'grant':
        if (command.role !== 'SUPER_ADMIN') throw new Error('unsupported')
        await apiClient.post('/admin/administrators', { userId: command.id })
        break
      case 'revoke':
        await apiClient.patch('/admin/administrators/' + command.id, { action: 'revoke' })
        break
      case 'settings':
        await apiClient.patch('/admin/settings', command.value)
        break
      case 'limits':
        await apiClient.patch('/admin/businesses/' + command.id + '/ai-limits', {
          enabled: command.value.enabled,
          monthlyRequestLimit: command.value.monthly,
        })
        break
      case 'role':
      case 'reset':
        throw new Error('unsupported')
    }
    return this.snapshot()
  },
}
