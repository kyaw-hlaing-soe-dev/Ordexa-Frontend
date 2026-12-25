export const APP_PATHS = {
  admin: '/admin',
  adminDemo: '/admin/demo',
  home: '/',
  login: '/login',
  register: '/register',
  onboarding: '/onboarding',
  demoDashboard: '/businesses/demo/dashboard',
  demoModule: (module: string) => `/businesses/demo/${module}`,
  businessModule: (businessId: string, module: string) => `/businesses/${businessId}/${module}`,
} as const
