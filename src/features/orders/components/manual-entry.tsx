import { readTelegram } from '../utils/telegram'
import type { TelegramDraft } from '../api/telegram'
import { customerOrderStatus, addressLabel } from '@/shared/lib/customer-labels'
import { useEffect, useRef, useState } from 'react'
import { manualApi, type Contact, type ManualShopSettings, type Product } from '../api/manual'
export type Translate = (en: string, my: string) => string
export function ManualEntry({
  t,
  products,
  settings,
  shop,
  submit,
  draft,
}: {
  t: Translate
  products: Product[]
  settings: ManualShopSettings
  shop: string
  draft?: TelegramDraft
  submit: (body: object) => void
}) {
  const [suggestions] = useState(() => readTelegram(draft?.messages ?? [], products))
  const [phone, setPhone] = useState(suggestions.phone),
    [name, setName] = useState(suggestions.name),
    [address, setAddress] = useState(suggestions.address),
    [message, setMessage] = useState('')
  const [matches, setMatches] = useState<Contact['matches']>([])
  const [selected, setSelected] = useState<Contact['selected']>(null)
  const [newBuyer, setNewBuyer] = useState(false)
  const [index, setIndex] = useState(-1)
  const [busy, setBusy] = useState(false)
  const request = useRef(0)
  useEffect(
    () => () => {
      request.current++
    },
    [shop],
  )
  function resetBuyer() {
    if (selected) {
      setName('')
      setAddress('')
    }
    setSelected(null)
    setMatches([])
    setNewBuyer(false)
    setIndex(-1)
    setMessage('')
    request.current++
    setBusy(false)
  }
  async function lookup(id?: string) {
    if (id) {
      setSelected(null)
      setName('')
      setAddress('')
      setIndex(-1)
      setNewBuyer(false)
    }
    const current = ++request.current
    setBusy(true)
    setMessage('')
    try {
      const result = await manualApi(shop).contact(phone, id)
      if (current !== request.current) return false
      if (result.selected) {
        const buyer = result.selected
        setSelected(buyer)
        setName(buyer.name)
        setAddress(suggestions.address || (buyer.addresses[0]?.value ?? ''))
        setIndex(
          suggestions.address
            ? buyer.addresses.findIndex((a) => a.value === suggestions.address)
            : buyer.addresses.length
              ? 0
              : -1,
        )
        setNewBuyer(false)
      } else {
        setMatches(result.matches)
        if (result.matches.length) {
          setMessage(
            t('Choose a customer or create a separate profile.', 'ဝယ်သူရွေးပါ သို့မဟုတ် အသစ်ဖန်တီးပါ။'),
          )
          return false
        }
        setMessage(t('New customer', 'ဝယ်သူအသစ်'))
      }
      return true
    } catch {
      if (current === request.current)
        setMessage(t('Lookup failed. Try again.', 'ရှာမရပါ။ ထပ်ကြိုးစားပါ။'))
      return false
    } finally {
      if (current === request.current) setBusy(false)
    }
  }
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState<Record<string, number>>(suggestions.cart)
  const [discount, setDiscount] = useState(0),
    [fee, setFee] = useState<number | null>(null)
  const deliveryFee = fee ?? settings.defaultDeliveryFee
  const lines = products.filter((p) => p.id in cart)
  const subtotal = lines.reduce((sum, p) => sum + Number(p.price) * cart[p.id], 0)
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const paymentMethod = String(data.get('method'))
        if (busy || (!selected && !newBuyer && !(await lookup()))) return
        submit({
          telegramDraftId: draft?.id,
          customerId: selected?.id ?? null,
          customerVersion: selected?.version,
          addressIndex: index < 0 ? undefined : index,
          phone,
          customerName: name,
          deliveryAddress: address,
          discount,
          deliveryFee,
          notes: data.get('notes'),
          paymentMethod,
          paymentStatus: paymentMethod === 'Cash on Delivery' ? 'COD' : 'Prepaid',
          items: lines.map((p) => ({
            productId: p.id,
            quantity: cart[p.id],
            reviewedPrice: draft ? String(p.price) : undefined,
          })),
        })
      }}
    >
      <h2>{draft ? 'Telegram · #' + draft.id.slice(0, 8) : t('New order', 'အော်ဒါအသစ်')}</h2>
      {draft && (
        <div className="space-y-2 rounded-xl bg-brand-soft p-4">
          <strong>{t('Original messages', 'မူရင်းစာများ')}</strong>
          <div className="max-h-52 overflow-auto whitespace-pre-wrap wrap-anywhere">
            {draft.messages.map((m, i) => (
              <p className="border-b border-border-card py-2" key={i}>
                {m}
              </p>
            ))}
          </div>
          {(!suggestions.phone || !suggestions.name || !suggestions.address) && (
            <p className="text-warning">
              {t('Complete the missing customer details.', 'ဝယ်သူအချက်အလက် ဖြည့်ပါ။')}
            </p>
          )}
          {suggestions.unmatched.length > 0 && (
            <p className="text-warning">
              {t('Check items and quantities', 'ပစ္စည်းနှင့် အရေအတွက် စစ်ပါ')} ·{' '}
              {suggestions.unmatched.join(' · ')}
            </p>
          )}
          {suggestions.prices.length > 0 && (
            <p className="text-warning">
              {t('Price differs. Catalogue prices apply.', 'ဈေးနှုန်းကွာနေပါသည်။ ဆိုင်ဈေးကို သုံးထားပါသည်။')}{' '}
              {suggestions.prices.join(' · ')}
            </p>
          )}
          <label className="flex items-center gap-2">
            <input style={{ width: 'auto', minHeight: 20 }} type="checkbox" required />
            {t(
              'I checked the buyer, delivery address, items and prices.',
              'ဝယ်သူ၊ လိပ်စာ၊ ပစ္စည်းနှင့် ဈေးနှုန်း စစ်ပြီးပါပြီ။',
            )}
          </label>
        </div>
      )}
      {!settings.deliveryEnabled && (
        <p role="alert">
          {t(
            'New orders are paused because delivery is turned off in Shop Settings.',
            'ဆိုင်ဆက်တင်များတွင် ပို့ဆောင်မှုကို ပိတ်ထားသောကြောင့် အော်ဒါအသစ်များကို ခေတ္တရပ်ထားသည်။',
          )}
        </p>
      )}
      <fieldset className="contents" disabled={busy}>
        <div className="flex items-end gap-2">
          <label className="min-w-0 flex-1">
            {t('Phone', 'ဖုန်း')}
            <input
              required
              minLength={5}
              maxLength={32}
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                resetBuyer()
              }}
            />
          </label>
          <button
            type="button"
            disabled={busy || phone.trim().length < 5}
            onClick={() => {
              resetBuyer()
              void lookup()
            }}
          >
            {t('Find customer', 'ဝယ်သူရှာရန်')}
          </button>
        </div>
        <span role="status" aria-live="polite">
          {busy ? t('Looking up…', 'ရှာနေသည်…') : message}
        </span>
        {matches.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {matches.map((c) => (
              <button
                type="button"
                key={c.id}
                disabled={busy}
                aria-pressed={selected?.id === c.id}
                onClick={() => void lookup(c.id)}
              >
                {c.name} · {c.id.slice(0, 6)}
              </button>
            ))}
            <button
              type="button"
              disabled={busy}
              aria-pressed={newBuyer}
              onClick={() => {
                if (selected) {
                  setName('')
                  setAddress('')
                }
                setSelected(null)
                setIndex(-1)
                setNewBuyer(true)
                setMessage(t('New customer', 'ဝယ်သူအသစ်'))
              }}
            >
              {t('Create separate profile', 'သီးခြားဖန်တီးရန်')}
            </button>
          </div>
        )}
        {selected && (
          <>
            {selected.recent.length > 0 && (
              <details>
                <summary>{t('Recent orders', 'လတ်တလော အော်ဒါများ')}</summary>
                {selected.recent.map((o) => (
                  <p key={o.number}>
                    {o.number} ·{' '}
                    {new Date(o.createdAt).toLocaleDateString('en-GB', { timeZone: 'Asia/Yangon' })}{' '}
                    · {customerOrderStatus(t, o.status)}
                  </p>
                ))}
              </details>
            )}
            <label>
              {t('Saved addresses', 'သိမ်းထားသောလိပ်စာများ')}
              <select
                value={index}
                onChange={(e) => {
                  const i = Number(e.target.value)
                  setIndex(i)
                  setAddress(selected.addresses[i]?.value ?? '')
                }}
              >
                {selected.addresses.map((a, i) => (
                  <option key={i} value={i}>
                    {addressLabel(t, a.label)} {i === 0 ? t('(Default)', '(မူလ)') : ''}
                  </option>
                ))}
                <option value={-1}>{t('One-time address', 'တစ်ကြိမ်သုံး လိပ်စာ')}</option>
              </select>
            </label>
          </>
        )}
        <label>
          {t('Customer name', 'ဝယ်သူအမည်')}
          <input
            required
            readOnly={!!selected}
            maxLength={180}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          {t('Delivery address', 'ပို့ရမည့်လိပ်စာ')}
          <input
            required
            maxLength={500}
            readOnly={index >= 0}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </label>
        <label>
          {t('Find items by name or SKU', 'ပစ္စည်းအမည် သို့ SKU ရှာရန်')}
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <div className="product-picker">
          {products
            .filter((p) => (p.sku + ' ' + p.name).toLowerCase().includes(search.toLowerCase()))
            .map((p) => (
              <button
                className="w-full text-left"
                key={p.id}
                type="button"
                onClick={() => setCart({ ...cart, [p.id]: (cart[p.id] ?? 0) + 1 })}
              >
                <span className="order-split">
                  <span>
                    {p.name}
                    <small>
                      {p.sku} · {t('Available', 'လက်ကျန်')} {p.remaining}
                    </small>
                  </span>
                  <span>
                    {Number(p.price).toLocaleString()} <b>＋</b>
                  </span>
                </span>
              </button>
            ))}
        </div>
        {lines.map((p) => (
          <div className="flex items-end gap-2" key={p.id}>
            <label className="flex-1">
              {p.name} × {p.price}
              <input
                type="number"
                required
                min={1}
                max={100000}
                value={cart[p.id] || ''}
                onChange={(e) => setCart({ ...cart, [p.id]: Number(e.target.value) })}
              />
            </label>
            <button
              type="button"
              onClick={() => {
                const next = { ...cart }
                delete next[p.id]
                setCart(next)
              }}
            >
              {t('Remove', 'ဖယ်ရန်')}
            </button>
          </div>
        ))}
        <div className="grid grid-cols-2 gap-3">
          <label>
            {t('Discount', 'လျှော့စျေး')}
            <input
              type="number"
              min={0}
              max={subtotal}
              onChange={(e) => setDiscount(Number(e.target.value))}
            />
          </label>
          <label>
            {t('Delivery fee', 'ပို့ခ')}
            <input
              type="number"
              min={0}
              value={deliveryFee}
              onChange={(e) => setFee(Number(e.target.value))}
            />
          </label>
        </div>
        <label>
          {t('Payment', 'ငွေပေးချေမှု')}
          <select
            name="method"
            defaultValue={
              settings.paymentMethods.includes('Cash on Delivery')
                ? 'Cash on Delivery'
                : settings.paymentMethods[0]
            }
          >
            {settings.paymentMethods.map((method) => (
              <option key={method} value={method}>
                {method === 'KPay'
                  ? 'KBZPay'
                  : method === 'Bank Transfer'
                    ? t('Bank transfer', 'ဘဏ်လွှဲ')
                    : method}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('Notes', 'မှတ်ချက်')}
          <input name="notes" />
        </label>
        <div className="checkout-bar">
          <strong aria-live="polite">
            {t('Total', 'စုစုပေါင်း')} · {(subtotal - discount + deliveryFee).toLocaleString()} MMK
          </strong>
          <button
            className="primary"
            disabled={
              busy ||
              !settings.deliveryEnabled ||
              !lines.length ||
              subtotal - discount + deliveryFee <= 0
            }
          >
            {t('Submit for approval', 'အတည်ပြုရန် တင်မည်')}
          </button>
        </div>
      </fieldset>
    </form>
  )
}
