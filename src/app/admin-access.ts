export async function loadAdminIdentity() {
  const { adminApi } = await import('@/features/admin')
  return adminApi.me()
}
