import { env } from '@/shared/config/env'
import { ApiError } from './api-error'

let getAccessToken: (() => Promise<string | null>) | undefined
export function installSession(read: () => Promise<string | null>) {
  getAccessToken = read
  return () => {
    if (getAccessToken === read) getAccessToken = undefined
  }
}
export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  idempotencyKey?: string
  csrfToken?: string
  responseType?: 'json' | 'text' | 'blob'
}

function buildUrl(path: string): string {
  const base = env.apiBaseUrl.replace(/\/+$/, '')
  // Allow either http://localhost:3000 or http://localhost:3000/api/v1 in env.
  const normalizedBase = /^https?:\/\/[^/]+$/i.test(base) ? `${base}/api/v1` : base
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${normalizedBase}${normalizedPath}`
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    body,
    headers: customHeaders,
    idempotencyKey,
    csrfToken,
    responseType = 'json',
    ...init
  } = options
  const headers = new Headers(customHeaders)

  if (getAccessToken) {
    const token = await getAccessToken()
    if (!token) throw Error('Session expired')
    headers.set('Authorization', 'Bearer ' + token)
  }
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  if (body !== undefined && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (idempotencyKey) {
    headers.set('Idempotency-Key', idempotencyKey)
  }

  if (csrfToken) {
    headers.set('X-CSRF-Token', csrfToken)
  }

  const serializedBody: BodyInit | undefined =
    body === undefined ? undefined : isFormData ? body : JSON.stringify(body)

  const response = await fetch(buildUrl(path), {
    ...init,
    credentials: 'include',
    headers,
    body: serializedBody,
  })

  if (!response.ok) {
    throw await ApiError.fromResponse(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  if (responseType === 'blob') return (await response.blob()) as T
  if (responseType === 'text') return (await response.text()) as T

  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'DELETE' }),
}
