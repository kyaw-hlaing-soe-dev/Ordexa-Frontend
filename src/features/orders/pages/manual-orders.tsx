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
  const [selected, select] = useState(''),
    [search, setSearch] = useState(''),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState('')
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
  const rows = orders.data ?? []
  const o = rows.find((r) => r.id === selected)
  const balances = new Map<string, number>()
  for (const r of rows) {
    if (r.workflow.payment === 'courier' && r.workflow.courier) {
      const key = r.workflow.courier.toLowerCase()
      balances.set(key, (balances.get(key) ?? 0) + Number(r.totalAmount))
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
    select(id)
    setMessage('')
  }
  return (
    <div className="manual-orders">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        {menuButton}
        <h1 className="mr-auto text-2xl font-semibold">
          {staff ? t('My orders', 'ကျွန်ုပ်၏ အော်ဒါများ') : t('Orders', 'အော်ဒါများ')}
        </h1>
        <button onClick={() => orders.refetch()}>{t('Refresh', 'ပြန်ဖွင့်ရန်')}</button>
        <button className="primary" onClick={() => go('new')}>
          {t('New order', 'အော်ဒါအသစ်')}
        </button>
      </div>
      {orders.isError || products.isError || warehouses.isError ? (
        <p role="alert">{t('Could not load shop data. Refresh to retry.', 'ပြန်ဖွင့်ပါ')}</p>
      ) : null}
      {orders.isLoading && <p role="status">{t('Loading…', 'ခဏစောင့်ပါ')}</p>}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section className={selected ? 'hidden! lg:grid!' : ''}>
          <input
            type="search"
            placeholder={t('Name, phone, order or courier', 'အမည်၊ ဖုန်း၊ အော်ဒါ၊ ပို့သူ')}
            aria-label={t('Search orders', 'အော်ဒါရှာရန်')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {!staff &&
            Array.from(balances, ([name, total]) => (
              <button key={name} onClick={() => setSearch('@' + name)}>
                {t('Due from', 'ရရန်')} {name} · {total.toLocaleString()} MMK
              </button>
            ))}
          <div className="grid max-h-[65vh] gap-2 overflow-auto p-1">
            {rows
              .filter((r) =>
                search.startsWith('@')
                  ? r.workflow.payment === 'courier' &&
                    r.workflow.courier?.toLowerCase() === search.slice(1)
                  : [r.customerName, r.phone, r.orderNumber, r.workflow.courier]
                      .join(' ')
                      .toLowerCase()
                      .includes(search.toLowerCase()),
              )
              .map((r) => (
                <button
                  key={r.id}
                  aria-pressed={r.id === selected}
                  className="text-left"
                  onClick={() => go(r.id)}
                >
                  {r.customerName} · {Number(r.totalAmount).toLocaleString()} MMK
                  <small>
                    #{r.orderNumber} · {statusLabel(t, r.workflow.shipping ?? r.orderStatus)}
                  </small>
                  <small>
                    {r.legacy
                      ? t('Review historical record', 'အော်ဒါဟောင်းစစ်ရန်')
                      : r.workflow.pending ||
                          (r.orderStatus === 'Cancelled' &&
                            r.workflow.payment === 'paid' &&
                            Number(r.totalAmount) > (r.workflow.refunded ?? 0))
                        ? statusLabel(t, 'request')
                        : statusLabel(t, r.workflow.waiting ? 'wait' : r.workflow.payment)}
                  </small>
                </button>
              ))}
            {!rows.length && !orders.isLoading && t('No orders yet', 'အော်ဒါမရှိသေးပါ')}
          </div>
        </section>
        <fieldset disabled={busy} className={selected ? '' : 'hidden! lg:grid!'}>
          {selected && (
            <button className="lg:hidden!" onClick={() => go('')}>
              ← {t('All orders', 'အော်ဒါများ')}
            </button>
          )}
          {message && (
            <p className="rounded-xl bg-red-50 p-3 text-red-800" role="alert">
              {message}
            </p>
          )}
          {selected === 'new' ? (
            <ManualEntry
              shop={shop}
              products={products.data ?? []}
              t={t}
              submit={(data) => save('new', data)}
            />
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
            <section>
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
