import {
  Bot,
  Building2,
  ChartBar,
  CreditCard,
  LayoutDashboard,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import type { Language } from '@/shared/types/common.types'

export interface WorkspaceDestination {
  path: string
  icon: LucideIcon
  en: string
  my: string
}

interface WorkspaceGroup {
  en: string
  my: string
  items: readonly WorkspaceDestination[]
}

export const WORKSPACE_GROUPS: readonly WorkspaceGroup[] = [
  {
    en: 'Overview',
    my: 'အနှစ်ချုပ်',
    items: [{ path: 'dashboard', icon: LayoutDashboard, en: 'Dashboard', my: 'ခြုံငုံသုံးသပ်ချက်' }],
  },
  {
    en: 'Sales & Operations',
    my: 'အရောင်းနှင့် လုပ်ငန်းများ',
    items: [
      { path: 'orders', icon: ShoppingCart, en: 'Orders', my: 'အော်ဒါများ' },
      { path: 'products', icon: Package, en: 'Products & Inventory', my: 'ကုန်ပစ္စည်းနှင့် လက်ကျန်' },
      { path: 'customers', icon: Users, en: 'Customers', my: 'ဖောက်သည်များ' },
      { path: 'sales-assistant', icon: Bot, en: 'Sales Assistant', my: 'AI အရောင်းလက်ထောက်' },
    ],
  },
  {
    en: 'Insights & Reports',
    my: 'အချက်အလက်နှင့် အစီရင်ခံစာများ',
    items: [
      {
        path: 'sales-overview',
        icon: ChartBar,
        en: 'Sales Overview',
        my: 'အရောင်းအကျဉ်းချုပ်',
      },
    ],
  },
  {
    en: 'Management',
    my: 'စီမံခန့်ခွဲရေး',
    items: [
      { path: 'profile', icon: Building2, en: 'Business Profile', my: 'လုပ်ငန်းအချက်အလက်' },
      { path: 'members', icon: Users, en: 'Members', my: 'ဝန်ထမ်းများ' },
      { path: 'settings', icon: Settings, en: 'Settings', my: 'ဆက်တင်များ' },
    ],
  },
]

// Preserve bookmarked modules outside the current sidebar.
const destinations: readonly WorkspaceDestination[] = [
  ...WORKSPACE_GROUPS.flatMap((group) => group.items),
  { path: 'payments', icon: CreditCard, en: 'Payments', my: 'ငွေပေးချေမှုများ' },
  { path: 'expenses', icon: Receipt, en: 'Expenses', my: 'အသုံးစရိတ်များ' },
  { path: 'reports', icon: ChartBar, en: 'Reports', my: 'အစီရင်ခံစာများ' },
  { path: 'subscription', icon: Wallet, en: 'Subscription', my: 'အဖွဲ့ဝင်အစီအစဉ်' },
]

export function findDestination(modulePath?: string): WorkspaceDestination | undefined {
  return destinations.find((item) => item.path === modulePath)
}

export function getDestinationTitle(destination: WorkspaceDestination, lang: Language): string {
  return destination[lang]
}

/** Backend guards remain authoritative. The demo has no Clerk membership. */
export function canOpenModule(path: string, role?: import('@/features/auth').BusinessRole) {
  if (role && import.meta.env.VITE_INVENTORY_PILOT === 'true')
    return (
      ['dashboard', 'products', 'settings'].includes(path) ||
      ((path === 'orders' ||
        (['sales-overview', 'customers'].includes(path) && role !== 'STAFF')) &&
        import.meta.env.VITE_MANUAL_ORDERS === 'true')
    )
  if (!role || role === 'OWNER') return true
  if (['members', 'sales-assistant'].includes(path)) return false
  return (
    role === 'MANAGER' || ['dashboard', 'orders', 'products', 'profile', 'settings'].includes(path)
  )
}
