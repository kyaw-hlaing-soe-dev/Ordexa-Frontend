import type { MoneyString } from '@/shared/types/common.types'

export const periods = ['today', 'week', 'month'] as const
export type Period = (typeof periods)[number]

export interface Summary {
  sales: MoneyString | null
  orders: number
  customers: number | null
}
export interface Task {
  key: 'confirm' | 'ship' | 'payment'
  count: number
}
export interface StockItem {
  product: string
  variant?: string
  remaining: number
}
export interface RecentOrder {
  id: string
  customer: string | null
  amount: MoneyString | null
  status: 'new' | 'confirmed' | 'packed' | 'delivered'
}
