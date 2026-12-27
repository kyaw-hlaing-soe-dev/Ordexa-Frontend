import { TelegramInbox } from '../components/telegram-inbox'
import type { TelegramDraft } from '../api/telegram'
import { orderBalances } from '../utils/order-balances'
import { isOrderInDateFilter } from '../utils/order-filters'
import { downloadOrdersExport } from '../utils/order-export'
import { Plus, RefreshCw, Search, ClipboardList } from 'lucide-react'
import type { Receipt } from '../api/manual'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useQueryClient } from '@tanstack/react-query'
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
    ),
    [search, setSearch] = useState(''),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState('')
  const [draft, setDraft] = useState<TelegramDraft>()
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
  const [start, setStart] = useState(''),
    [end, setEnd] = useState('')
  const rows = (orders.data ?? []).filter(
    (r) => !(start || end) || isOrderInDateFilter(r.createdAt, 'custom', start, end),
  )

  const [filter, choose] = useState('all')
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
      <div className="order-header mb-5 flex flex-wrap items-center gap-3">
        {menuButton}
        <h1 className="mr-auto text-2xl font-semibold">
          {staff ? t('My orders', 'ကျွန်ုပ်၏ အော်ဒါများ') : t('Orders', 'အော်ဒါများ')}
        </h1>
        <button
          aria-label={t('Refresh', 'ပြန်ဖွင့်ရန်')}
          onClick={() => client.invalidateQueries({ queryKey: scope })}
        >
          <RefreshCw size={17} className={orders.isFetching ? 'animate-spin' : ''} />
        </button>
        <button className="primary" onClick={() => go('new')}>
          <Plus size={18} aria-hidden />
          {t('New order', 'အော်ဒါအသစ်')}
        </button>
      </div>
      <TelegramInbox
        shop={shop}
        t={t}
        review={(item) => {
          go('new')
          setDraft(item)
        }}
      />
      {orders.isError || products.isError || warehouses.isError || settings.isError ? (
        <p role="alert">{t('Could not load shop data. Refresh to retry.', 'ပြန်ဖွင့်ပါ')}</p>
      ) : null}
      {orders.isLoading && <p role="status">{t('Loading…', 'ခဏစောင့်ပါ')}</p>}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section className={selected ? 'hidden! lg:grid!' : ''}>
          <label className="queue-search">
            <Search size={17} />
            <input
              type="search"
              placeholder={t('Name, phone, order or courier', 'အမည်၊ ဖုန်း၊ အော်ဒါ၊ ပို့သူ')}
              aria-label={t('Search orders', 'အော်ဒါရှာရန်')}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                if (selected !== 'new') go('')
              }}
            />
          </label>
          <div className="queue-filters">
            {groups.map((g) => (
              <button
                key={g.id}
                aria-pressed={filter === g.id}
                onClick={() => {
                  choose(g.id)
                  go('')
                }}
              >
                {g.title} <span>{rows.filter(g.match).length}</span>
              </button>
            ))}
          </div>
          {!staff &&
            Array.from(balances, ([name, total]) => (
              <button
                key={name}
                onClick={() => {
                  choose('all')
                  go('')
                  setSearch('@' + name)
                }}
              >
                {t('Due from', 'ရရန်')} {name} · {total.toLocaleString()} MMK
              </button>
            ))}
          {!staff && (
            <details>
              <summary>
                {t('Dates, balances & export', 'ရက်စွဲ၊ ငွေစာရင်းနှင့် ဖိုင်ထုတ်ရန်')}
                {(start || end) && ' •'}
              </summary>
              <div className="grid grid-cols-2 gap-2">
                <label>
                  {t('From', 'မှ')}
                  <input
                    type="date"
                    value={start}
                    max={end}
                    onChange={(e) => {
                      setStart(e.target.value)
                      go('')
                    }}
                  />
                </label>
                <label>
                  {t('Through', 'အထိ')}
                  <input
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
                <button
                  onClick={() => {
                    setStart('')
                    setEnd('')
                  }}
                >
                  {t('Clear dates', 'ရက်စွဲဖယ်ရန်')}
                </button>
              )}
              <small>
                {t('Matching orders by creation date · Yangon · MMK', 'အော်ဒါတင်ရက်အလိုက် · ရန်ကုန် · ကျပ်')}
              </small>
              {[
                [t('Customer due', 'ဝယ်သူထံမှ ရရန်'), totals.customer],
                [t('Courier due', 'ပို့သူထံမှ ရရန်'), totals.courier],
                [t('Shop received', 'ဆိုင်ငွေရပြီး'), totals.received],
                [t('Refunded', 'ပြန်အမ်းပြီး'), totals.refunded],
              ].map(([name, value]) => (
                <div className="order-split" key={String(name)}>
                  {name}
                  <strong>{value.toLocaleString()}</strong>
                </div>
              ))}
              <div className="grid grid-cols-2 gap-2">
                {(['csv', 'excel'] as const).map((format) => (
                  <button
                    key={format}
                    disabled={!visible.length}
                    onClick={() => downloadOrdersExport(visible, format, 'filtered')}
                  >
                    {t('Export', 'ထုတ်ရန်')} {format.toUpperCase()}
                  </button>
                ))}
              </div>
            </details>
          )}
          <div className="queue-rows">
            {visible.map((r) => {
              const payment = r.legacy
                ? t('Owner review', 'ပိုင်ရှင်စစ်ရန်')
                : needsRefund(r)
                  ? r.workflow.pending
                    ? statusLabel(t, 'request')
                    : t('Review refund', 'ပြန်အမ်းငွေ စစ်ရန်')
                  : statusLabel(t, r.workflow.waiting ? 'wait' : r.workflow.payment)
              const stage = r.workflow.shipping ?? r.orderStatus
              return (
                <button
                  key={r.id}
                  aria-pressed={r.id === o?.id}
                  className="queue-item"
                  onClick={() => go(r.id)}
                >
                  <span className="order-split">
                    <strong>{r.customerName}</strong>
                    <b>{Number(r.totalAmount).toLocaleString()} MMK</b>
                  </span>
                  <small>
                    #{r.orderNumber} ·{' '}
                    {new Date(r.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      timeZone: 'Asia/Yangon',
                    })}
                  </small>
                  <span className="order-split">
                    <span className="stage" data-stage={stage}>
                      {statusLabel(t, stage)}
                    </span>
                    <span className="payment-note">{payment}</span>
                  </span>
                </button>
              )
            })}
            {!visible.length && !orders.isLoading && (
              <p className="py-5 text-center">
                {rows.length
                  ? t('No matching orders', 'မတွေ့ပါ')
                  : t('No orders yet', 'အော်ဒါမရှိသေးပါ')}
              </p>
            )}
          </div>
        </section>
        <fieldset disabled={busy} className={selected ? '' : 'hidden! lg:grid!'}>
          {selected && (
            <button className="lg:hidden!" onClick={() => go('')}>
              ← {t('All orders', 'အော်ဒါများ')}
            </button>
          )}
          {message && (
            <p
              className="rounded-xl border-l-4 border-black bg-neutral-100 p-3 text-black"
              role="alert"
            >
              {message}
            </p>
          )}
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
              <p role="status">
                {settings.isError
                  ? t(
                      'Could not load shop settings. Refresh to retry.',
                      'ဆိုင်ဆက်တင်များကို ဖွင့်မရပါ။ ပြန်ဖွင့်ပြီး ထပ်ကြိုးစားပါ။',
                    )
                  : t('Loading shop settings…', 'ဆိုင်ဆက်တင်များကို ဖွင့်နေသည်…')}
              </p>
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
            <section className="justify-items-center py-16!">
              <ClipboardList size={38} color="#666666" />
              {t(
                'Choose an order to see details or start a new order.',
                'အော်ဒါတစ်ခုရွေးပါ သို့မဟုတ် အသစ်တင်ပါ။',
              )}
            </section>
          )}
        </fieldset>
      </div>
    </div>
  )
}
