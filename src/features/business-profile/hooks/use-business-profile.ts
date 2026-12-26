import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { isDemoWorkspace } from '@/shared/constants/app.constants'
import { businessKeys } from '../api/business.keys'
import { loadProfile, saveProfile } from '../api/profile-storage'
import type { Profile } from '../schemas/business-profile.schema'

const profileKey = (id: string) => [...businessKeys.detail(id), 'demo-profile'] as const
export function useBusinessProfile(id: string, enabled: boolean) {
  return useQuery({
    queryKey: profileKey(id),
    queryFn: () => loadProfile(id),
    enabled,
    retry: false,
    staleTime: isDemoWorkspace(id) ? Infinity : 30_000,
  })
}
export function useSaveProfile(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (profile: Profile) => saveProfile(id, profile),
    onSuccess: (profile) => client.setQueryData(profileKey(id), profile),
  })
}
