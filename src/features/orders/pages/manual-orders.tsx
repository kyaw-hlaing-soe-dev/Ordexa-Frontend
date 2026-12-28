import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  ClipboardList,
  Download,
  Plus,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react'
import { PageHeader } from '@/shared/components/common/page-header'
import { SearchInput } from '@/shared/components/common/search-input'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { LoadingSkeleton } from '@/shared/components/feedback/loading-skeleton'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { cn } from '@/shared/lib/utils'
import { TelegramInbox } from '../components/telegram-inbox'
import type { TelegramDraft } from '../api/telegram'
import { orderBalances } from '../utils/order-balances'
import { isOrderInDateFilter } from '../utils/order-filters'
import { downloadOrdersExport } from '../utils/order-export'
import type { Receipt } from '../api/manual'
import { ManualEntry, type Translate } from '../components/manual-entry'
import { statusLabel } from '../utils/manual-status'
import { ManualDetail } from '../components/manual-detail'
import { manualApi, type Quote } from '../api/manual'
import './manual.css'

export function ManualOrders({
  businessId: shop,
  menuButton,
  checkoutOnly: staff = false,
}: {
  businessId: string
  menuButton?: ReactNode
  checkoutOnly?: boolean
}) {
  const { i18n } = useTranslation()
  const t: Translate = (en, my) => (i18n.language.startsWith('my') ? my : en)
  const [selected, select] = useState(
    () => new URLSearchParams(window.location.search).get('order') ?? '',
  )
  const [search, setSearch] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [draft, setDraft] = useState<TelegramDraft>()
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [filter, choose] = useState('all')

  const api = manualApi(shop)
  const client = useQueryClient()
  const scope = ['businesses', shop]
  const orders = useQuery({
    queryKey: [...scope, 'orders', 'queue', staff],
    queryFn: () => api.orders(staff),
    refetchInterval: 30000,
  })
  const products = useQuery({ queryKey: [...scope, 'products', 'manual'], queryFn: api.products })
  const warehouses = useQuery({
    queryKey: [...scope, 'warehouses', 'manual'],
    queryFn: api.warehouses,
  })
  const settings = useQuery({
    queryKey: [...scope, 'settings'],
    queryFn: api.settings,
    staleTime: 30_000,
  })

  const rows = (orders.data ?? []).filter(
    (r) => !(start || end) || isOrderInDateFilter(r.createdAt, 'custom', start, end),
  )

  const needsRefund = (r: Receipt) =>
    Boolean(
      r.workflow.pending ||
      (r.orderStatus === 'Cancelled' &&
        r.workflow.payment === 'paid' &&
        r.items.some((i) => (r.workflow.units?.[i.productId] ?? 0) < i.quantity) &&
        Number(r.totalAmount) > (r.workflow.refunded ?? 0)),
    )

  const groups = [
    { id: 'all', title: t('All', 'အားလုံး'), match: () => true },
    {
      id: 'review',
      title: t('To review', 'စစ်ရန်'),
      match: (r: Receipt) =>
        r.orderStatus === 'Pending' ||
        (r.orderStatus === 'Delivered' && ['due', 'courier'].includes(r.workflow.payment)) ||
        needsRefund(r) ||
        r.workflow.shipping === 'received',
    },
    {
      id: 'ship',
      title: t('Delivery', 'ပို့ရန်'),
      match: (r: Receipt) => ['Confirmed', 'Processing'].includes(r.orderStatus),
    },
    {
      id: 'closed',
      title: t('Closed', 'ပြီးဆုံး'),
      match: (r: Receipt) =>
        ['Cancelled', 'Delivered'].includes(r.orderStatus) &&
        !needsRefund(r) &&
        (r.orderStatus === 'Cancelled' || ['paid', 'settled'].includes(r.workflow.payment)),
    },
  ]

  const visible = rows
    .filter(groups.find((g) => g.id === filter)!.match)
    .filter((r) =>
      search.startsWith('@')
        ? r.workflow.payment === 'courier' &&
          (r.workflow.courierKey ?? r.workflow.courier?.toLowerCase()) === search.slice(1)
        : [r.customerName, r.phone, r.orderNumber, r.workflow.courier]
            .join(' ')
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
    )

  const o = selected ? orders.data?.find((r) => r.id === selected) : visible[0]
  const totals = orderBalances(visible)
  const balances = new Map<string, bigint>()
  for (const r of rows) {
    if (r.workflow.payment === 'courier' && r.workflow.courier) {
      const key = r.workflow.courierKey ?? r.workflow.courier.toLowerCase()
      balances.set(key, (balances.get(key) ?? 0n) + BigInt(r.totalAmount))
    }
  }

  async function save(action: string, data: object = {}): Promise<Quote | undefined> {
    setBusy(true)
    setMessage('')
    try {
      const result =
        action === 'new' ? await api.create(data) : o ? await api.act(o, action, data) : undefined
      if (result && 'fee' in result) return result
      if (result && 'id' in result && typeof result.id === 'string') select(result.id)
      if (action !== 'new' && o) select(o.id)
      await client.invalidateQueries({ queryKey: scope })
    } catch {
      setMessage(
        action === 'confirm'
          ? t(
              'Could not confirm. Check available stock and payment.',
              'အတည်မပြုနိုင်ပါ။ လက်ကျန်နှင့် ငွေချေမှုကို စစ်ပါ။',
            )
          : t(
              'Could not save. Check the details and latest status before retrying.',
              'မသိမ်းနိုင်ပါ။ အချက်အလက်နှင့် အခြေအနေကို ပြန်စစ်ပါ။',
            ),
      )
      void orders.refetch()
    } finally {
      setBusy(false)
    }
  }

  const go = (id: string) => {
    setDraft(undefined)
    select(id)
    setMessage('')
  }

  return (
    <div className="manual-orders">
      <PageHeader
        menuButton={menuButton}
        title={staff ? t('My orders', 'ကျွန်ုပ်၏ အော်ဒါများ') : t('Orders', 'အော်ဒါများ')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t('Refresh', 'ပြန်ဖွင့်ရန်')}
              onClick={() => client.invalidateQueries({ queryKey: scope })}
            >
              <RefreshCw
                size={16}
                className={orders.isFetching ? 'motion-safe:animate-spin' : ''}
                aria-hidden="true"
              />
            </Button>
            <Button type="button" onClick={() => go('new')}>
              <Plus size={16} aria-hidden="true" />
              {t('New order', 'အော်ဒါအသစ်')}
            </Button>
          </div>
        }
      />

      <div className="mx-auto max-w-6xl space-y-4 p-panel md:p-6">
        <TelegramInbox
          shop={shop}
          t={t}
          orders={orders.data ?? []}
          ordersLoading={orders.isPending}
          ordersError={orders.isError}
          products={products.data ?? []}
          viewOrder={go}
          review={(item) => {
            go('new')
            setDraft(item)
          }}
        />

        {orders.isError || products.isError || warehouses.isError || settings.isError ? (
          <ErrorState
            title={t('Could not load shop data', 'အချက်အလက် ဖွင့်မရပါ')}
            description={t('Could not load shop data. Refresh to retry.', 'ပြန်ဖွင့်ပြီး ထပ်ကြိုးစားပါ။')}
            retryLabel={t('Retry', 'ထပ်ကြိုးစားရန်')}
            onRetry={() => void client.invalidateQueries({ queryKey: scope })}
          />
        ) : null}

        {orders.isLoading ? (
          <LoadingSkeleton rows={6} />
        ) : (
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
            <WorkspaceCard
              className={cn(selected && 'hidden lg:block')}
              contentClassName="space-y-3 p-3.5 sm:p-4"
            >
              <SearchInput
                wrapperClassName="max-w-none"
                placeholder={t('Name, phone, order or courier', 'အမည်၊ ဖုန်း၊ အော်ဒါ၊ ပို့သူ')}
                aria-label={t('Search orders', 'အော်ဒါရှာရန်')}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  if (selected !== 'new') go('')
                }}
              />

              <div
                role="group"
                aria-label={t('Order status filter', 'အော်ဒါ အခြေအနေ')}
                className="flex flex-wrap gap-1 rounded-ds-md border border-border-card bg-surface-shell p-1"
              >
                {groups.map((g) => {
                  const active = filter === g.id
                  const count = rows.filter(g.match).length
                  return (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        choose(g.id)
                        go('')
                      }}
                      className={cn(
                        'inline-flex min-h-8 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-ds-sm px-2.5 py-1 text-xs font-medium transition-colors',
                        active
                          ? 'bg-surface font-semibold text-text-primary shadow-panel'
                          : 'text-text-secondary hover:text-text-primary',
                      )}
                    >
                      <span>{g.title}</span>
                      <span
                        className={cn(
                          'tabular-nums',
                          active ? 'text-[var(--color-suite-hover)]' : 'text-text-secondary',
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  )
                })}
              </div>

              {!staff && balances.size > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(balances, ([name, total]) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        choose('all')
                        go('')
                        setSearch('@' + name)
                      }}
                      className="inline-flex min-h-8 items-center gap-1.5 rounded-ds-sm border border-warning/25 bg-[var(--color-warning-soft)] px-2.5 py-1 text-xs font-medium text-warning transition-colors hover:brightness-95"
                    >
                      <span>
                        {t('Due from', 'ရရန်')} {name}
                      </span>
                      <strong className="tabular-nums">{total.toLocaleString()} MMK</strong>
                    </button>
                  ))}
                </div>
              )}

              {!staff && (
                <details className="rounded-ds-md border border-border-card bg-surface-shell/60 px-3 py-2 text-sm">
                  <summary className="flex min-h-8 cursor-pointer items-center justify-between gap-2 font-medium text-text-primary">
                    <span className="inline-flex items-center gap-2">
                      <SlidersHorizontal
                        size={14}
                        className="text-[var(--color-suite)]"
                        aria-hidden
                      />
                      {t('Dates, balances & export', 'ရက်စွဲ၊ ငွေစာရင်းနှင့် ဖိုင်ထုတ်ရန်')}
                      {(start || end) && (
                        <span className="size-1.5 rounded-full bg-[var(--color-suite)]" />
                      )}
                    </span>
                  </summary>
                  <div className="mt-3 space-y-3 border-t border-border-card pt-3">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1 text-xs font-medium text-text-secondary">
                        <span>{t('From', 'မှ')}</span>
                        <Input
                          type="date"
                          value={start}
                          max={end}
                          onChange={(e) => {
                            setStart(e.target.value)
                            go('')
                          }}
                        />
                      </label>
                      <label className="space-y-1 text-xs font-medium text-text-secondary">
                        <span>{t('Through', 'အထိ')}</span>
                        <Input
                          type="date"
                          min={start}
                          value={end}
                          onChange={(e) => {
                            setEnd(e.target.value)
                            go('')
                          }}
                        />
                      </label>
                    </div>
                    {(start || end) && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setStart('')
                          setEnd('')
                        }}
                      >
                        {t('Clear dates', 'ရက်စွဲဖယ်ရန်')}
                      </Button>
                    )}
                    <p className="text-xs text-text-secondary">
                      {t(
                        'Matching orders by creation date · Yangon · MMK',
                        'အော်ဒါတင်ရက်အလိုက် · ရန်ကုန် · ကျပ်',
                      )}
                    </p>
                    <dl className="divide-y divide-border-card rounded-ds-sm border border-border-card bg-surface px-3 text-xs">
                      {[
                        [t('Customer due', 'ဝယ်သူထံမှ ရရန်'), totals.customer],
                        [t('Courier due', 'ပို့သူထံမှ ရရန်'), totals.courier],
                        [t('Shop received', 'ဆိုင်ငွေရပြီး'), totals.received],
                        [t('Refunded', 'ပြန်အမ်းပြီး'), totals.refunded],
                      ].map(([name, value]) => (
                        <div className="flex items-center justify-between py-2" key={String(name)}>
                          <dt className="text-text-secondary">{name}</dt>
                          <dd className="font-semibold tabular-nums text-text-primary">
                            {value.toLocaleString()} MMK
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <div className="grid grid-cols-2 gap-2">
                      {(['csv', 'excel'] as const).map((format) => (
                        <Button
                          key={format}
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={!visible.length}
                          onClick={() => downloadOrdersExport(visible, format, 'filtered')}
                        >
                          <Download size={14} aria-hidden />
                          {t('Export', 'ထုတ်ရန်')} {format.toUpperCase()}
                        </Button>
                      ))}
                    </div>
                  </div>
                </details>
              )}

              <div className="max-h-[64vh] divide-y divide-border-card overflow-y-auto rounded-ds-md border border-border-card bg-surface">
                {visible.map((r) => {
                  const payment = r.legacy
                    ? t('Owner review', 'ပိုင်ရှင်စစ်ရန်')
                    : needsRefund(r)
                      ? r.workflow.pending
                        ? statusLabel(t, 'request')
                        : t('Review refund', 'ပြန်အမ်းငွေ စစ်ရန်')
                      : statusLabel(t, r.workflow.waiting ? 'wait' : r.workflow.payment)
                  const stage = r.workflow.shipping ?? r.orderStatus
                  const isActive = r.id === o?.id
                  return (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => go(r.id)}
                      className={cn(
                        'block w-full space-y-1.5 px-3.5 py-3 text-left transition-colors',
                        isActive
                          ? 'bg-brand-soft shadow-[inset_3px_0_var(--color-suite)]'
                          : 'bg-surface hover:bg-surface-shell',
                      )}
                    >
                      <span className="order-split">
                        <strong className="text-sm font-semibold text-text-primary">
                          {r.customerName}
                        </strong>
                        <b className="text-sm font-semibold tabular-nums text-text-primary">
                          {Number(r.totalAmount).toLocaleString()} MMK
                        </b>
                      </span>
                      <span className="block text-xs text-text-secondary">
                        #{r.orderNumber} ·{' '}
                        {new Date(r.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          timeZone: 'Asia/Yangon',
                        })}
                      </span>
                      <span className="block text-xs text-text-secondary">
                        {r.source === 'Telegram Bot'
                          ? t('Telegram Bot', 'Telegram Bot')
                          : t('Manual', 'ကိုယ်တိုင်ထည့်သွင်း')}{' '}
                        · {r.phone}
                      </span>
                      <span className="block text-sm text-text-body break-words">
                        {r.items.map((item) => item.productName + ' × ' + item.quantity).join(', ')}
                      </span>
                      <span className="order-split pt-0.5">
                        <span className="stage" data-stage={stage}>
                          {statusLabel(t, stage)}
                        </span>
                        <span className="text-xs font-medium text-text-secondary">{payment}</span>
                      </span>
                    </button>
                  )
                })}
                {!visible.length && !orders.isLoading && (
                  <p className="px-4 py-10 text-center text-sm text-text-secondary">
                    {rows.length
                      ? t('No matching orders', 'မတွေ့ပါ')
                      : t('No orders yet', 'အော်ဒါမရှိသေးပါ')}
                  </p>
                )}
              </div>
            </WorkspaceCard>

            <div className={cn('min-w-0 space-y-3', !selected && 'hidden lg:block')}>
              {selected && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => go('')}
                >
                  <ArrowLeft size={15} aria-hidden />
                  {t('All orders', 'အော်ဒါများ')}
                </Button>
              )}

              {message && <ToastBanner kind="error" message={message} />}

              <fieldset disabled={busy} className="min-w-0 space-y-3 border-0 p-0">
                {selected === 'new' ? (
                  settings.data && products.data ? (
                    <ManualEntry
                      key={draft?.id ?? 'manual'}
                      draft={draft}
                      shop={shop}
                      products={products.data ?? []}
                      settings={settings.data}
                      t={t}
                      submit={(data) => save('new', data)}
                    />
                  ) : (
                    <WorkspaceCard>
                      <p role="status" className="text-sm text-text-secondary">
                        {settings.isError
                          ? t(
                              'Could not load shop settings. Refresh to retry.',
                              'ဆိုင်ဆက်တင်များကို ဖွင့်မရပါ။ ပြန်ဖွင့်ပြီး ထပ်ကြိုးစားပါ။',
                            )
                          : t('Loading shop settings…', 'ဆိုင်ဆက်တင်များကို ဖွင့်နေသည်…')}
                      </p>
                    </WorkspaceCard>
                  )
                ) : o ? (
                  <ManualDetail
                    key={o.id + ':' + o.version}
                    t={t}
                    o={o}
                    act={save}
                    staff={staff}
                    warehouses={warehouses.data ?? []}
                  />
                ) : (
                  <WorkspaceCard contentClassName="flex flex-col items-center justify-center gap-3 py-16 text-center">
                    <span className="inline-flex size-12 items-center justify-center rounded-ds-lg border border-border-card bg-surface-shell text-text-secondary">
                      <ClipboardList size={22} aria-hidden />
                    </span>
                    <p className="max-w-xs text-sm text-text-secondary">
                      {t(
                        'Choose an order to see details or start a new order.',
                        'အော်ဒါတစ်ခုရွေးပါ သို့မဟုတ် အသစ်တင်ပါ။',
                      )}
                    </p>
                  </WorkspaceCard>
                )}
              </fieldset>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
