import { useEffect, useRef, useState } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Badge } from '@/shared/components/ui/badge'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { customerOrderStatus, addressLabel } from '@/shared/lib/customer-labels'
import { cn } from '@/shared/lib/utils'
import { readTelegram } from '../utils/telegram'
import type { TelegramDraft } from '../api/telegram'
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
  const [phone, setPhone] = useState(suggestions.phone)
  const [name, setName] = useState(suggestions.name)
  const [address, setAddress] = useState(suggestions.address)
  const [message, setMessage] = useState('')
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
  const [discount, setDiscount] = useState(0)
  const [fee, setFee] = useState<number | null>(null)
  const deliveryFee = fee ?? settings.defaultDeliveryFee
  const lines = products.filter((p) => p.id in cart)
  const subtotal = lines.reduce((sum, p) => sum + Number(p.price) * cart[p.id], 0)
  const total = subtotal - discount + deliveryFee

  return (
    <WorkspaceCard contentClassName="p-4 sm:p-6">
      <form
        className="space-y-5"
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
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-card pb-3.5">
          <h2 className="text-lg font-bold tracking-tight text-text-primary">
            {draft ? 'Telegram · #' + draft.id.slice(0, 8) : t('New order', 'အော်ဒါအသစ်')}
          </h2>
          {draft && <Badge variant="suite">Telegram Draft</Badge>}
        </div>

        {draft && (
          <div className="space-y-3 rounded-ds-lg border border-[var(--color-suite)]/25 bg-[var(--color-suite-soft)] p-4 text-sm">
            <strong className="block text-text-primary">
              {t('Original messages', 'မူရင်းစာများ')}
            </strong>
            <div className="max-h-48 divide-y divide-border-card overflow-auto rounded-ds-md border border-border-card bg-surface px-3 whitespace-pre-wrap wrap-anywhere">
              {draft.messages.map((m, i) => (
                <p className="py-2 text-text-body" key={i}>
                  {m}
                </p>
              ))}
            </div>
            {(!suggestions.phone || !suggestions.name || !suggestions.address) && (
              <p className="font-medium text-warning">
                {t('Complete the missing customer details.', 'ဝယ်သူအချက်အလက် ဖြည့်ပါ။')}
              </p>
            )}
            {suggestions.unmatched.length > 0 && (
              <p className="font-medium text-warning">
                {t('Check items and quantities', 'ပစ္စည်းနှင့် အရေအတွက် စစ်ပါ')} ·{' '}
                {suggestions.unmatched.join(' · ')}
              </p>
            )}
            {suggestions.prices.length > 0 && (
              <p className="font-medium text-warning">
                {t('Price differs. Catalogue prices apply.', 'ဈေးနှုန်းကွာနေပါသည်။ ဆိုင်ဈေးကို သုံးထားပါသည်။')}{' '}
                {suggestions.prices.join(' · ')}
              </p>
            )}
            <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-text-primary">
              <input
                type="checkbox"
                required
                className="mt-1 size-4 shrink-0 accent-[var(--color-suite)]"
              />
              <span className="font-medium">
                {t(
                  'I checked the buyer, delivery address, items and prices.',
                  'ဝယ်သူ၊ လိပ်စာ၊ ပစ္စည်းနှင့် ဈေးနှုန်း စစ်ပြီးပါပြီ။',
                )}
              </span>
            </label>
          </div>
        )}

        {!settings.deliveryEnabled && (
          <ToastBanner
            kind="warning"
            message={t(
              'New orders are paused because delivery is turned off in Shop Settings.',
              'ဆိုင်ဆက်တင်များတွင် ပို့ဆောင်မှုကို ပိတ်ထားသောကြောင့် အော်ဒါအသစ်များကို ခေတ္တရပ်ထားသည်။',
            )}
          />
        )}

        <fieldset className="min-w-0 space-y-5 border-0 p-0" disabled={busy}>
          {/* Customer section */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-text-primary">
              {t('Customer', 'ဝယ်သူအချက်အလက်')}
            </h3>
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-0 flex-1 basis-48 space-y-1.5 text-sm">
                <span className="font-medium text-label">{t('Phone', 'ဖုန်း')} *</span>
                <Input
                  required
                  minLength={5}
                  maxLength={32}
                  type="tel"
                  placeholder="09 123 456 789"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    resetBuyer()
                  }}
                />
              </label>
              <Button
                type="button"
                variant="outline"
                disabled={busy || phone.trim().length < 5}
                onClick={() => {
                  resetBuyer()
                  void lookup()
                }}
              >
                <Search size={15} aria-hidden />
                {t('Find customer', 'ဝယ်သူရှာရန်')}
              </Button>
            </div>

            {(busy || message) && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs font-medium text-text-secondary"
              >
                {busy ? t('Looking up…', 'ရှာနေသည်…') : message}
              </p>
            )}

            {matches.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {matches.map((c) => {
                  const active = selected?.id === c.id
                  return (
                    <button
                      type="button"
                      key={c.id}
                      disabled={busy}
                      aria-pressed={active}
                      onClick={() => void lookup(c.id)}
                      className={cn(
                        'min-h-9 rounded-ds-md border px-3 py-1.5 text-xs font-medium transition-colors',
                        active
                          ? 'border-[var(--color-suite)] bg-brand-soft text-text-primary'
                          : 'border-border-card bg-surface text-text-body hover:bg-surface-shell',
                      )}
                    >
                      {c.name} · {c.id.slice(0, 6)}
                    </button>
                  )
                })}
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
                  className={cn(
                    'min-h-9 rounded-ds-md border px-3 py-1.5 text-xs font-medium transition-colors',
                    newBuyer
                      ? 'border-[var(--color-suite)] bg-brand-soft text-text-primary'
                      : 'border-border-card bg-surface text-text-body hover:bg-surface-shell',
                  )}
                >
                  {t('Create separate profile', 'သီးခြားဖန်တီးရန်')}
                </button>
              </div>
            )}

            {selected && (
              <div className="space-y-3 rounded-ds-md border border-border-card bg-surface-shell/60 p-3">
                {selected.recent.length > 0 && (
                  <details className="text-xs">
                    <summary className="cursor-pointer font-medium text-text-primary">
                      {t('Recent orders', 'လတ်တလော အော်ဒါများ')} ({selected.recent.length})
                    </summary>
                    <div className="mt-2 space-y-1 text-text-secondary">
                      {selected.recent.map((o) => (
                        <p key={o.number}>
                          #{o.number} ·{' '}
                          {new Date(o.createdAt).toLocaleDateString('en-GB', {
                            timeZone: 'Asia/Yangon',
                          })}{' '}
                          · {customerOrderStatus(t, o.status)}
                        </p>
                      ))}
                    </div>
                  </details>
                )}
                <label className="block space-y-1 text-sm">
                  <span className="font-medium text-label">
                    {t('Saved addresses', 'သိမ်းထားသောလိပ်စာများ')}
                  </span>
                  <select
                    className="field-control"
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
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-label">{t('Customer name', 'ဝယ်သူအမည်')} *</span>
                <Input
                  required
                  readOnly={!!selected}
                  maxLength={180}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-label">
                  {t('Delivery address', 'ပို့ရမည့်လိပ်စာ')} *
                </span>
                <Input
                  required
                  maxLength={500}
                  readOnly={index >= 0}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </label>
            </div>
          </div>

          {/* Items section */}
          <div className="space-y-3 border-t border-border-card pt-4">
            <h3 className="text-sm font-semibold text-text-primary">
              {t('Products', 'ပစ္စည်းများ')}
            </h3>
            <label className="block space-y-1.5 text-sm">
              <span className="sr-only">
                {t('Find items by name or SKU', 'ပစ္စည်းအမည် သို့ SKU ရှာရန်')}
              </span>
              <Input
                type="search"
                placeholder={t('Find items by name or SKU', 'ပစ္စည်းအမည် သို့ SKU ရှာရန်')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <div className="max-h-48 divide-y divide-border-card overflow-auto rounded-ds-md border border-border-card bg-surface">
              {products
                .filter((p) => (p.sku + ' ' + p.name).toLowerCase().includes(search.toLowerCase()))
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setCart({ ...cart, [p.id]: (cart[p.id] ?? 0) + 1 })}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-surface-shell"
                  >
                    <span className="min-w-0">
                      <span className="block font-medium text-text-primary">{p.name}</span>
                      <span className="block text-xs text-text-secondary">
                        {p.sku} · {t('Available', 'လက်ကျန်')} {p.remaining}
                      </span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold tabular-nums text-text-primary">
                      {Number(p.price).toLocaleString()}
                      <Plus size={15} className="text-[var(--color-suite)]" aria-hidden />
                    </span>
                  </button>
                ))}
            </div>

            {lines.length > 0 && (
              <div className="space-y-2 rounded-ds-md border border-border-card bg-surface-shell/60 p-3">
                {lines.map((p) => (
                  <div className="flex flex-wrap items-end gap-2" key={p.id}>
                    <label className="min-w-0 flex-1 space-y-1 text-sm">
                      <span className="font-medium text-text-primary">
                        {p.name}{' '}
                        <span className="font-normal text-text-secondary">
                          × {Number(p.price).toLocaleString()} MMK
                        </span>
                      </span>
                      <Input
                        type="number"
                        required
                        min={1}
                        max={100000}
                        value={cart[p.id] || ''}
                        onChange={(e) => setCart({ ...cart, [p.id]: Number(e.target.value) })}
                      />
                    </label>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label={t('Remove', 'ဖယ်ရန်') + ' ' + p.name}
                      onClick={() => {
                        const next = { ...cart }
                        delete next[p.id]
                        setCart(next)
                      }}
                    >
                      <Trash2 size={15} aria-hidden />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pricing & payment */}
          <div className="grid gap-3 border-t border-border-card pt-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-label">{t('Discount', 'လျှော့စျေး')} (MMK)</span>
              <Input
                type="number"
                min={0}
                max={subtotal}
                onChange={(e) => setDiscount(Number(e.target.value))}
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-label">{t('Delivery fee', 'ပို့ခ')} (MMK)</span>
              <Input
                type="number"
                min={0}
                value={deliveryFee}
                onChange={(e) => setFee(Number(e.target.value))}
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-label">{t('Payment', 'ငွေပေးချေမှု')}</span>
              <select
                name="method"
                className="field-control"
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
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-label">{t('Notes', 'မှတ်ချက်')}</span>
              <Input name="notes" />
            </label>
          </div>

          {/* Sticky submit bar */}
          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-border-card bg-surface pt-4">
            <div>
              <span className="block text-xs text-text-secondary">{t('Total', 'စုစုပေါင်း')}</span>
              <strong
                aria-live="polite"
                className="text-lg font-bold tabular-nums text-text-primary"
              >
                {total.toLocaleString()} MMK
              </strong>
            </div>
            <Button
              type="submit"
              size="lg"
              disabled={busy || !settings.deliveryEnabled || !lines.length || total <= 0}
            >
              {t('Submit for approval', 'အတည်ပြုရန် တင်မည်')}
            </Button>
          </div>
        </fieldset>
      </form>
    </WorkspaceCard>
  )
}
