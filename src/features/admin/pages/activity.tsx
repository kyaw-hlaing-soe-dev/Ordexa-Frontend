import { since } from '../services/metrics'
import { formatYangonDateTime } from '@/shared/lib/date'
import { Button } from '@/shared/components/ui/button'
import { useAdmin, useCopy, useFilters } from '../hooks/use-admin'
import { day } from '../services/admin-demo.service'
import { actions } from '../types/admin'
import { Editor, Filter, List, Period } from '../components/controls'
export function Activity({ target, recent = false }: { target?: string; recent?: boolean }) {
  const { data } = useAdmin()
  const { t, lang } = useCopy()
  const { get } = useFilters()
  const names: Record<string, string> = {
    system: t('system'),
    platform: t('platform'),
    ...Object.fromEntries([...data.shops, ...data.users].map((u) => [u.id, u.name])),
  }
  const full = !target && !recent
  const from = since(get('period'))
  const rows = data.logs.filter((l) =>
    target
      ? l.target === target
      : day(l.at) >= from &&
        (!full || (['action', 'actor', 'kind'] as const).every((k) => !get(k) || get(k) === l[k])),
  )
  const value = (v: string) =>
    ['true', 'false', 'my', 'en', 'SUPER_ADMIN', 'SUPPORT_ADMIN', 'VIEWER'].includes(v) ? t(v) : v
  return (
    <div className="space-y-4">
      {full && (
        <div className="flex flex-wrap gap-2">
          <Filter
            name="actor"
            options={[...new Set(data.logs.map((l) => l.actor))]}
            labels={names}
          />
          <Filter name="action" options={actions} />
          <Filter name="kind" options={['user', 'business', 'platform']} />
          <Period />
        </div>
      )}
      <List
        label="activity-logs"
        compact={recent || !!target}
        rows={recent ? rows.slice(0, 5) : rows}
        columns={[
          {
            label: t('action'),
            cell: (l) => (
              <Editor
                title={t(l.action)}
                description={names[l.target]}
                trigger={
                  <Button size="sm" variant="link" className="px-0">
                    {t(l.action)}
                  </Button>
                }
              >
                {() => (
                  <div className="space-y-2 text-sm">
                    <p>
                      {names[l.actor]} · {formatYangonDateTime(l.at, lang)}
                    </p>
                    {l.reason && (
                      <p className="break-words">
                        {l.reason === 'review' ? t('review') : l.reason}
                      </p>
                    )}
                    {Object.entries(l.changes).map(([key, [a, b]]) => (
                      <p key={key} className="break-words">
                        <strong>
                          {key.startsWith('defaults.') && t('defaults') + ' · '}
                          {t(key.replace('defaults.', ''))}
                        </strong>{' '}
                        {value(a)} → {value(b)}
                      </p>
                    ))}
                  </div>
                )}
              </Editor>
            ),
          },
          { label: t('target'), cell: (l) => names[l.target] },
          { label: t('actor'), cell: (l) => names[l.actor] },
          { label: t('date'), cell: (l) => formatYangonDateTime(l.at, lang) },
          { label: t('result'), cell: (l) => t(l.success ? 'success' : 'failed') },
        ]}
      />
    </div>
  )
}
