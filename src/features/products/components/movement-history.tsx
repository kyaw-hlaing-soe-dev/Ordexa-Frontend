import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'
import { formatYangonDateTime } from '@/shared/lib/date'
import { useMovements } from '../hooks/use-catalog'

export function MovementHistory({
  businessId,
  variantId,
}: {
  businessId: string
  variantId: string
}) {
  const { t, i18n } = useTranslation('products')
  const [expanded, setExpanded] = useState(false)
  const history = useMovements(businessId, variantId, expanded)
  return (
    <details onToggle={(e) => setExpanded(e.currentTarget.open)}>
      <summary className="cursor-pointer py-2 font-semibold">{t('history')}</summary>
      {expanded &&
        (history.isPending ? (
          <p role="status">{t('loading')}</p>
        ) : history.isError ? (
          <Button variant="outline" onClick={() => void history.refetch()}>
            {t('retry')}
          </Button>
        ) : history.data.length === 0 ? (
          <p className="type-secondary">{t('noHistory')}</p>
        ) : (
          <ul className="divide-y divide-border-card">
            {history.data.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 py-2 text-sm">
                <div className="min-w-0 wrap-anywhere">
                  {item.reason || t('opening')}
                  <p className="type-secondary">
                    {item.warehouseName} ·{' '}
                    {formatYangonDateTime(item.createdAt, i18n.language === 'my' ? 'my' : 'en')}
                  </p>
                </div>
                <strong className="tabular-nums">
                  {item.delta > 0 ? '+' : ''}
                  {item.delta}
                </strong>
              </li>
            ))}
          </ul>
        ))}
    </details>
  )
}
