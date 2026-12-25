import { useSearchParams } from 'react-router'
import { normalizeSalesDatePreset } from '../sales-overview-date'
import type { SalesDatePreset, SalesDateRange } from '../sales-overview.types'

const DEFAULT_PRESET: SalesDatePreset = 'month'
export function useSalesDateRange(scope: 'sales' | 'transactions' = 'sales') {
  const [searchParams, setSearchParams] = useSearchParams()
  const presetParam = `${scope}Range`
  const startDateParam = `${scope}From`
  const endDateParam = `${scope}To`
  const rawPreset = searchParams.get(presetParam)
  const normalizedPreset = normalizeSalesDatePreset(rawPreset)

  const dateRange: SalesDateRange = {
    preset:
      scope === 'transactions' && normalizedPreset === 'quarter'
        ? DEFAULT_PRESET
        : (normalizedPreset ?? DEFAULT_PRESET),
    startDate: searchParams.get(startDateParam) ?? '',
    endDate: searchParams.get(endDateParam) ?? '',
  }

  const setPreset = (preset: SalesDatePreset) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (preset === DEFAULT_PRESET) next.delete(presetParam)
        else next.set(presetParam, preset)
        next.delete(startDateParam)
        next.delete(endDateParam)
        return next
      },
      { replace: true },
    )
  }

  const setCustomDate = (field: 'startDate' | 'endDate', value: string) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.set(presetParam, 'custom')
        const key = field === 'startDate' ? startDateParam : endDateParam
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  }

  return { dateRange, setPreset, setCustomDate }
}
