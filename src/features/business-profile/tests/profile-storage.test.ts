import { beforeEach, describe, expect, it, vi } from 'vitest'

const client = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn() }))
vi.mock('@/shared/api/client', () => ({ apiClient: client }))

import { loadProfile, saveProfile } from '../api/profile-storage'
import type { Profile } from '../schemas/business-profile.schema'

const profile: Profile = {
  name: 'Demo Shop',
  category: 'fashion',
  products: [{ name: 'Shirt' }],
  logo: '',
  description: '',
  phone: '',
  email: '',
  city: '',
  address: '',
  facebook: '',
  tiktok: '',
  telegram: '',
}

describe('business profile API', () => {
  beforeEach(() => vi.clearAllMocks())

  it('reads and saves live profiles through the business-scoped API', async () => {
    client.get.mockResolvedValue({ data: profile })
    client.patch.mockResolvedValue({ data: profile })

    await expect(loadProfile('business-id')).resolves.toEqual(profile)
    await expect(saveProfile('business-id', profile)).resolves.toEqual(profile)

    expect(client.get).toHaveBeenCalledWith('/businesses/business-id/profile')
    expect(client.patch).toHaveBeenCalledWith('/businesses/business-id/profile', profile)
  })
})
