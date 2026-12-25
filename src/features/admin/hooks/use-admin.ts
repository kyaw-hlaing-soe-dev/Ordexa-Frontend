import { createContext, useContext } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { service } from '../services/admin.service'
import { actor } from '../mocks/data'
import { adminApi } from '../api/admin.api'
import type { AdminData, AiUsageRecord, Change } from '../types/admin'
import type { AdminSnapshot } from '../api/admin.api'
import { useLocation } from 'react-router'
const demoQueryKey = ['admin', 'demo', 'v1'] as const
const liveQueryKey = ['admin', 'live', 'v1'] as const
export function useAdminQuery() {
  const { pathname } = useLocation()
  const demo = pathname === base || pathname.startsWith(base + '/')
  const queryKey = demo ? demoQueryKey : liveQueryKey
  const client = useQueryClient()
  const query = useQuery({
    queryKey,
    queryFn: async (): Promise<AdminSnapshot> => {
      if (!demo) return adminApi.snapshot()
      const data = await service.read()
      return {
        data,
        currentUserId: actor,
        usage: service.usage(data),
        usageAvailable: true,
        usageFeatures: ['analyst', 'planner', 'assistant'] as const,
        monthlyUsage: null,
        usageTruncated: false,
      }
    },
    retry: false,
  })
  const mutation = useMutation({
    mutationFn: (command: Change) =>
      demo
        ? service.change(command).then((data) => ({
            data,
            currentUserId: actor,
            usage: service.usage(data),
            usageAvailable: true,
            usageFeatures: ['analyst', 'planner', 'assistant'] as const,
            monthlyUsage: null,
            usageTruncated: false,
          }))
        : adminApi.change(command),
    onSuccess: (data) => client.setQueryData(queryKey, data),
  })
  return { query, mutation, demo }
}
export const AdminContext = createContext<{
  data: AdminData
  currentUserId: string
  usage: AiUsageRecord[]
  usageAvailable: boolean
  usageFeatures: readonly ('analyst' | 'planner' | 'assistant')[]
  monthlyUsage: Record<string, number> | null
  usageTruncated: boolean
  live: boolean
  save: (c: Change, done?: () => void) => void
  busy: boolean
  dismissError: () => void
  error: string
} | null>(null)
export function useAdmin() {
  const value = useContext(AdminContext)
  if (!value) throw Error('Missing admin context')
  return value
}
export function useCopy() {
  const { t, i18n } = useTranslation('admin')
  return { t, lang: i18n.language === 'my' ? ('my' as const) : ('en' as const) }
}
export function useFilters() {
  const [params, setParams] = useSearchParams()
  const get = (key: string) => params.get(key) ?? ''
  function set(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (key !== 'page') next.delete('page')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  return {
    get,
    set,
    clear: () => setParams({}, { replace: true }),
    q: get('q').trim().toLowerCase(),
  }
}
export const base = '/admin/demo'
