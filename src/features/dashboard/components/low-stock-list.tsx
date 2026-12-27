import { Package } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { StockItem } from '../dashboard.types'
import { DashboardCard } from './dashboard-card'

export function LowStockList({ items }: { items?: StockItem[] }) {
  const { t } = useTranslation('dashboard')
  if (items?.length === 0) return null
  return (
    <DashboardCard title={t('stock')} icon={Package}>
      {!items ? (
        <p className="type-secondary">{t('stockHint')}</p>
      ) : (
        <ul className="divide-y divide-border-card">
          {items.slice(0, 5).map(({ product, variant, remaining }) => (
            <li
              key={product + variant}
              className="flex min-h-12 items-center justify-between gap-3 py-2.5"
            >
              <span className="text-sm font-medium text-text-primary wrap-anywhere">
                {product}
                {variant && (
                  <span className="type-secondary ml-2 inline-block font-normal">{variant}</span>
                )}
              </span>
              <span className="shrink-0 rounded-ds-sm border border-warning/25 bg-[var(--color-warning-soft)] px-2 py-0.5 text-xs font-semibold text-warning tabular-nums">
                {t('remaining', { count: remaining })}
              </span>
            </li>
          ))}
        </ul>
      )}
    </DashboardCard>
  )
}
