import { apiClient, installSession } from '@/shared/api/client'
import type { ApiEnvelope } from '@/shared/types/common.types'
import type { LoginRequest, RegisterRequest, SessionData } from '../types/auth.types'

export function installClerkSession(getToken: () => Promise<string | null>) {
  return installSession(getToken)
}

export const authApi = {
  sync: () => apiClient.post<ApiEnvelope<SessionData>>('/auth/sync').then((r) => r.data),
  getSession: () => apiClient.get<ApiEnvelope<SessionData>>('/auth/me').then((res) => res.data),
  login: (payload: LoginRequest) =>
    apiClient.post<ApiEnvelope<SessionData>>('/auth/login', payload).then((res) => res.data),
  register: (payload: RegisterRequest) =>
    apiClient.post<ApiEnvelope<SessionData>>('/auth/register', payload).then((res) => res.data),
  logout: () => apiClient.post<void>('/auth/logout'),
}
