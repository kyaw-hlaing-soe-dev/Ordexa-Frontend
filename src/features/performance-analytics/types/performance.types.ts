import type { Language } from '@/shared/types/common.types'

export const periods = ['week', 'today', 'days30', 'month'] as const
export const metrics = ['views', 'likes', 'comments', 'shares'] as const
export const sorts = ['views', 'likes', 'comments', 'newest'] as const
export type Period = (typeof periods)[number]
export type Metric = (typeof metrics)[number]
export type Sort = (typeof sorts)[number]
export type Counts = Record<Metric, number | null>
type Copy = Record<Language, string>

export interface Video extends Counts {
  id: string
  title: string
  publishedAt: string
  thumbnail?: string
  url?: string
  format?: string
  observation?: Copy
}

export interface Report {
  totals: Counts
  // Only supply a baseline for an equivalent, complete previous interval.
  previous?: Counts
  daily?: Array<Counts & { date: string }>
  videos: Video[]
  insight?: { finding: Copy; action?: Copy; videoId?: string }
}

export type PeriodState =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'empty' }
  | { status: 'ready'; report: Report }

export interface PerformanceData {
  businessId: string
  account: string | null
  verification?: 'not_verified'
  evidence?: Array<{
    source: string
    url?: string
    observedAt?: string
    note?: string
  }>
  periods: Partial<Record<Period, PeriodState>>
}
