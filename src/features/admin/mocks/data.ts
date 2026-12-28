import { categories, features, type AdminData, type AiUsageRecord } from '../types/admin'
export const actor = 'u1'
const names = [
  'May Thu',
  'Hnin Ei',
  'Aung Min',
  'Su Mon',
  'Thiri',
  'Kyaw Lin',
  'Nandar',
  'Wai Yan',
  'Moe Moe',
  'Zin Mar',
]
const stores = [
  'Thazin Fashion',
  'Hnin Beauty',
  'Shwe Bites',
  'Ko Mobile',
  'Mya Living',
  'Yoon Handmade',
  'Luna Wear',
  'May Glow',
  'Tea Leaf Kitchen',
  'Pixel Case',
  'Yangon Home',
  'Pearl Craft',
  'Cherry Closet',
  'Pure Skin',
  'Mandalay Snacks',
  'Nova Tech',
  'Cozy House',
  'Jade Gifts',
  'Ivy Style',
  'Lily Care',
  'Golden Mango',
  'One Accessories',
  'Lotus Living',
  'Rose Bags',
  'Muse Apparel',
  'Dew Beauty',
  'Bagan Treats',
  'Smart Hub',
  'Oak Home',
  'Silver Star',
]
const defaults = { monthly: 500, assistant: 300, enabled: true }
export function seed(now = new Date()): AdminData {
  const ago = (hours: number) => new Date(now.getTime() - hours * 3600000).toISOString()
  const users = Array.from({ length: 50 }, (_, i) => ({
    id: 'u' + (i + 1),
    name: names[i % 10] + ['', ' Aye', ' Htet', ' Win', ' Oo'][Math.floor(i / 10)],
    email: 'account' + (i + 1) + '@example.com',
    active: i % 13 !== 12,
    last: ago(i * 4),
  }))
  const shops = stores.map((name, i) => ({
    id: 'b' + (i + 1),
    name,
    category: categories[i % 6],
    owner: users[i + 3].id,
    phone: '09 •••• ' + (1200 + i),
    joined: ago(i * 78 + 1),
    active: i % 9 !== 4,
    ...(i % 5 === 0 ? { limits: { ...defaults, monthly: 60 } } : {}),
  }))
  return {
    created: now.toISOString(),
    users,
    shops,
    admins: [
      { user: actor, role: 'SUPER_ADMIN' },
      { user: 'u2', role: 'SUPPORT_ADMIN' },
      { user: 'u3', role: 'VIEWER' },
    ],
    members: shops.flatMap((s, i) => [
      { shop: s.id, user: s.owner, role: 'OWNER' as const },
      {
        shop: s.id,
        user: users[33 + (i % 17)].id,
        role: i % 2 ? ('MANAGER' as const) : ('STAFF' as const),
      },
    ]),
    settings: {
      name: 'Ordexa',
      registration: true,
      defaultActive: true,
      language: 'my',
      currency: 'MMK',
      timezone: 'Asia/Yangon',
      defaults,
      assistant: true,
    },
    logs: shops
      .flatMap<AdminData['logs'][number]>((shop, i) => [
        {
          id: 'join' + i,
          actor: 'system',
          target: shop.id,
          kind: 'business' as const,
          action: 'registered' as const,
          at: shop.joined,
          success: true,
          reason: '',
          changes: {} as AdminData['logs'][number]['changes'],
        },
        ...(!shop.active
          ? [
              {
                id: 'pause' + i,
                actor,
                target: shop.id,
                kind: 'business' as const,
                action: 'suspend' as const,
                at: ago(i),
                success: true,
                reason: 'review',
                changes: { active: ['true', 'false'] as [string, string] },
              },
            ]
          : []),
      ])
      .sort((a, b) => b.at.localeCompare(a.at)),
  }
}
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Yangon' })
export function day(value: string | Date) {
  return dayFormat.format(new Date(value))
}
export function usage(data: AdminData, now = new Date()): AiUsageRecord[] {
  const joined = data.shops.map((s) => day(s.joined))
  const rows: AiUsageRecord[] = []
  for (let i = 0; i < 90; i++) {
    const date = day(new Date(now.getTime() - i * 86400000))
    data.shops.forEach((shop, j) => {
      if (joined[j] > date) return
      features.forEach((feature, k) => {
        const n = (Number(date.replaceAll('-', '')) * 17 + j * 37 + k * 23) % 101
        const requests = 1 + (n % 11)
        rows.push({
          shop: shop.id,
          feature,
          day: date,
          requests,
          failed: n % 17 === 0 ? 1 : 0,
          input: requests * (320 + n),
          output: requests * (85 + n),
          cents: requests * (k + 1),
        })
      })
    })
  }
  return rows
}
