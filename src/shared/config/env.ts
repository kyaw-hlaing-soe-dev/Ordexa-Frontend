export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'Ordexa',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api/v1',
} as const
