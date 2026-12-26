import type { SessionData } from '@/features/auth'

export const demoSessionFixture: SessionData = {
  user: {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'owner@example.com',
    displayName: 'Daw Su',
    phone: '09123456789',
  },
  businesses: [
    {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Yangon Apparel',
      slug: 'yangon-apparel',
      currency: 'MMK',
      timezone: 'Asia/Yangon',
      language: 'my',
      role: 'OWNER',
      trialEndsAt: null,
    },
  ],
  capabilities: {
    '22222222-2222-4222-8222-222222222222': [
      'catalog.read',
      'catalog.write',
      'inventory.read',
      'orders.read',
      'pos.checkout',
    ],
  },
}
