import { since } from '../services/metrics'
import { Link, useParams } from 'react-router'
import { Button } from '@/shared/components/ui/button'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { formatYangonDate, formatYangonDateTime } from '@/shared/lib/date'
import { categories, type AdminBusiness, type AdminUser } from '../types/admin'
import { day } from '../services/admin-demo.service'
import { base, useAdmin, useCopy, useFilters } from '../hooks/use-admin'
import { Actions, Editor, Filter, List, RecordLink, Search, Status } from '../components/controls'
import { Activity } from './activity'
import { Usage, EditLimits } from './usage'

function Toggle({ row }: { row: AdminUser | AdminBusiness }) {
  const { save, currentUserId } = useAdmin()
  const { t } = useCopy()
  const type = row.active ? 'suspend' : 'activate'
  if (row.id === currentUserId) return <span>{t('you')}</span>
  return (
    <Editor
      title={t(type)}
      description={row.name}
      trigger={
        <Button variant="outline" size="sm">
          {t(type)}
        </Button>
      }
    >
      {(close) => (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            save(
              {
                type,
                id: row.id,
                kind: 'owner' in row ? 'business' : 'user',
                reason: String(new FormData(e.currentTarget).get('reason') ?? ''),
              },
              close,
            )
          }}
        >
          {row.active && (
            <label>
              {t('reason')}
              <textarea className="field-control mt-2" name="reason" required maxLength={200} />
            </label>
          )}
          <Actions close={close} label={type} danger={row.active} />
        </form>
      )}
    </Editor>
  )
}
export function Directory({
  users = false,
  recent = false,
}: {
  users?: boolean
  recent?: boolean
}) {
  const { data } = useAdmin()
  const { t, lang } = useCopy()
  const { q, get } = useFilters()
  const owner = (s: AdminBusiness) => data.users.find((u) => u.id === s.owner)
  const match = (r: AdminBusiness | AdminUser) =>
    !get('status') || r.active === (get('status') === 'active')
  const shops = data.shops
    .filter((s) =>
      recent
        ? day(s.joined) >= since(get('period'))
        : match(s) &&
          (!get('category') || get('category') === s.category) &&
          [s.name, s.phone, owner(s)?.name, owner(s)?.email].join(' ').toLowerCase().includes(q),
    )
    .sort((a, b) => (get('sort') === 'oldest' ? 1 : -1) * a.joined.localeCompare(b.joined))
  return (
    <div className="space-y-4">
      {!recent && (
        <div className="flex flex-wrap gap-2">
          <Search />
          <Filter name="status" options={['active', 'suspended']} />
          {!users && (
            <>
              <Filter name="category" options={categories} />
              <Filter name="sort" first="newest" options={['oldest']} />
            </>
          )}
        </div>
      )}
      {users ? (
        <List
          label="users"
          rows={data.users.filter(
            (u) => match(u) && (u.name + ' ' + u.email).toLowerCase().includes(q),
          )}
          columns={[
            {
              label: t('user'),
              cell: (u) => (
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="grid size-8 place-items-center rounded-full bg-surface-shell"
                  >
                    {u.name[0]}
                  </span>
                  <RecordLink row={u} kind="users" />
                </div>
              ),
            },
            { label: t('email'), cell: (u) => u.email },
            {
              label: t('businesses'),
              cell: (u) => data.members.filter((m) => m.user === u.id).length,
            },
            { label: t('status'), cell: (u) => <Status active={u.active} /> },
            {
              label: t('last'),
              cell: (u) => (u.last ? formatYangonDateTime(u.last, lang) : '—'),
            },
            { label: t('manage'), cell: (u) => <Toggle row={u} /> },
          ]}
        />
      ) : (
        <List
          label="businesses"
          rows={recent ? shops.slice(0, 5) : shops}
          compact={recent}
          columns={[
            { label: t('business'), cell: (s) => <RecordLink row={s} kind="businesses" /> },
            { label: t('OWNER'), cell: (s) => owner(s)?.name },
            { label: t('category'), cell: (s) => t(s.category) },
            { label: t('status'), cell: (s) => <Status active={s.active} /> },
            { label: t('joined'), cell: (s) => formatYangonDate(s.joined, lang) },
            ...(recent
              ? []
              : [{ label: t('manage'), cell: (s: AdminBusiness) => <Toggle row={s} /> }]),
          ]}
        />
      )}
    </div>
  )
}
export function Detail({ users = false }: { users?: boolean }) {
  const { id } = useParams()
  const { data } = useAdmin()
  const { t, lang } = useCopy()
  const { get, set } = useFilters()
  const row = (users ? data.users : data.shops).find((r) => r.id === id)
  if (!row) return <EmptyState title={t('missing')} />
  const shop = 'owner' in row ? row : null
  const tabs = shop ? ['members', 'ai-usage', 'activity-logs'] : ['businesses', 'activity-logs']
  const tab = tabs.find((v) => v === get('tab')) ?? tabs[0]
  const members = data.members.filter((m) => (shop ? m.shop : m.user) === id)
  return (
    <div className="space-y-5">
      <Link className="text-sm underline" to={base + (shop ? '/businesses' : '/users')}>
        ← {t(shop ? 'businesses' : 'users')}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="type-section">{row.name}</h2>
          <p className="type-secondary">
            {'owner' in row
              ? [
                  t(row.category),
                  row.phone,
                  t('joined') + ' ' + formatYangonDate(row.joined, lang),
                ].join(' · ')
              : row.email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Status active={row.active} />
          {shop && <EditLimits shop={shop} />}
          <Toggle row={row} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-b pb-2">
        {tabs.map((k) => (
          <Button
            key={k}
            variant={tab === k ? 'secondary' : 'ghost'}
            aria-pressed={tab === k}
            onClick={() => set('tab', k)}
          >
            {t(k)}
          </Button>
        ))}
      </div>
      {tab === 'activity-logs' ? (
        <Activity target={id} />
      ) : tab === 'ai-usage' ? (
        <Usage shopId={id} />
      ) : (
        <List
          compact
          label={tab}
          rows={members.map((m) => ({ ...m, id: m.shop + m.user }))}
          columns={[
            {
              label: t(shop ? 'user' : 'business'),
              cell: (m) => {
                const r = shop
                  ? data.users.find((u) => u.id === m.user)
                  : data.shops.find((s) => s.id === m.shop)
                return r && <RecordLink row={r} kind={shop ? 'users' : 'businesses'} />
              },
            },
            { label: t('role'), cell: (m) => t(m.role) },
          ]}
        />
      )}
    </div>
  )
}
