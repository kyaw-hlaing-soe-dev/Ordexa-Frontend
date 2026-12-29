import { OrderPhotos } from './order-photos'
import { MapPin, Phone, Package, Truck, History, ReceiptText } from 'lucide-react'
import { useState } from 'react'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Badge } from '@/shared/components/ui/badge'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { compress, manualApi, type Receipt, type Quote } from '../api/manual'
import type { Translate } from '../types/translate'
import { statusLabel } from '../utils/manual-status'

export function ManualDetail({
  o,
  t,
  staff,
  act,
  warehouses,
}: {
  o: Receipt
  t: Translate
  staff: boolean
  act: (action: string, data?: object) => Promise<Quote | undefined>
  warehouses: { id: string; name: string }[]
}) {
  const s = o.workflow
  const pending = o.orderStatus === 'Pending'
  const packed = o.orderStatus === 'Processing'
  const cod = o.paymentMethod === 'Cash on Delivery'
  const paid = ['paid', 'settled'].includes(s.payment)

  const [proof, setProof] = useState('')
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [quote, setQuote] = useState<{ input: object; result: Quote }>()
  const [returns, setReturns] = useState<Record<string, number>>({})

  const manager = !staff && !o.legacy
  const label = (key: string) => statusLabel(t, key)
  const button = (
    action: string,
    title: string,
    variant: 'default' | 'outline' | 'destructive' = 'outline',
  ) => (
    <Button type="button" variant={variant} onClick={() => act(action)}>
      {title}
    </Button>
  )
  const field = (name: string, title: string, type = 'text') => (
    <label className="block space-y-1.5 text-sm">
      <span className="font-medium text-label">{title}</span>
      <Input required name={name} type={type} min={type === 'number' ? 1 : undefined} />
    </label>
  )
  const reason = field('reason', t('Reason', 'အကြောင်းပြချက်'))
  const transfer = field('reference', t('Transaction ID', 'ငွေလွှဲနံပါတ်'))
  const amount = field('amount', t('Actual amount (MMK)', 'ငွေပမာဏ (MMK)'), 'number')
  const proofEvent = o.events.filter((e) => e.kind === 'submit').at(-1)
  const net = Number(o.totalAmount) - (s.refunded ?? 0)

  const timeline = [
    ...o.events,
    ...o.history.map((h) => ({
      id: h.id,
      actor: h.actor,
      kind: h.status,
      createdAt: h.timestamp,
      data: {} as Receipt['events'][number]['data'],
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <WorkspaceCard contentClassName="space-y-5 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-card pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-text-secondary">
              #{o.orderNumber}
            </span>
            {o.source === 'Telegram Bot' && <Badge variant="suite">Telegram</Badge>}
            {s.waiting && pending && <Badge variant="warning">{label('wait')}</Badge>}
          </div>
          <h2 className="text-xl font-bold tracking-tight text-text-primary">{o.customerName}</h2>
        </div>
        <span className="stage" data-stage={s.shipping ?? o.orderStatus}>
          {label(s.shipping ?? o.orderStatus)}
        </span>
      </div>

      {/* Contact & shipping */}
      <div className="grid gap-3 rounded-ds-md border border-border-card bg-surface-shell/60 p-3.5 text-sm sm:grid-cols-2">
        <div className="flex items-start gap-2.5 text-text-body">
          <Phone size={15} className="mt-0.5 shrink-0 text-text-secondary" aria-hidden />
          <a
            href={'tel:' + o.phone.replace(/[^+0-9]/g, '')}
            className="font-medium text-[var(--color-suite-hover)] hover:underline"
          >
            {o.phone}
          </a>
        </div>
        <div className="flex items-start gap-2.5 text-text-body">
          <MapPin size={15} className="mt-0.5 shrink-0 text-text-secondary" aria-hidden />
          <span className="wrap-anywhere">{o.deliveryAddress}</span>
        </div>
        {s.courier && (
          <div className="flex items-center gap-2.5 text-text-body sm:col-span-2">
            <Truck size={15} className="shrink-0 text-[var(--color-suite)]" aria-hidden />
            <span className="font-medium">
              {s.courier} · <span className="font-mono text-xs">{s.tracking}</span>
            </span>
          </div>
        )}
        {o.notes && (
          <p className="rounded-ds-sm border border-border-card bg-surface px-3 py-2 text-xs text-text-body sm:col-span-2">
            {o.notes}
          </p>
        )}
      </div>

      {/* Line items */}
      <div className="space-y-2.5">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-text-primary">
          <ReceiptText size={15} className="text-[var(--color-suite)]" aria-hidden />
          {t('Items', 'ပစ္စည်းများ')}
        </h3>
        <div className="divide-y divide-border-card rounded-ds-md border border-border-card bg-surface">
          {o.items.map((i) => (
            <div key={i.id} className="flex items-center justify-between gap-3 px-3.5 py-3 text-sm">
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-ds-sm bg-surface-shell text-text-secondary">
                  <Package size={16} aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="wrap-anywhere font-medium text-text-primary">{i.productName}</p>
                  <p className="text-xs tabular-nums text-text-secondary">
                    {i.quantity} × {Number(i.unitPrice).toLocaleString()} MMK
                    {s.excluded?.[i.productId] && pending
                      ? ` · ${t('To ship', 'ပို့ရန်')} ${i.quantity - s.excluded[i.productId]}`
                      : ''}
                  </p>
                </div>
              </div>
              <strong className="shrink-0 font-semibold tabular-nums text-text-primary">
                {Number(i.lineTotal).toLocaleString()} MMK
              </strong>
            </div>
          ))}
        </div>
      </div>

      {/* Totals */}
      <dl className="space-y-2 rounded-ds-md border border-border-card bg-surface-shell/60 p-4 text-sm tabular-nums">
        <div className="flex items-center justify-between">
          <dt className="text-text-secondary">{t('Subtotal', 'ပစ္စည်းတန်ဖိုး')}</dt>
          <dd className="font-medium text-text-primary">
            {Number(o.subtotal).toLocaleString()} MMK
          </dd>
        </div>
        {Number(o.discount) > 0 && (
          <div className="flex items-center justify-between">
            <dt className="text-text-secondary">{t('Discount', 'လျှော့စျေး')}</dt>
            <dd className="font-medium text-danger">−{Number(o.discount).toLocaleString()} MMK</dd>
          </div>
        )}
        <div className="flex items-center justify-between">
          <dt className="text-text-secondary">{t('Delivery fee', 'ပို့ခ')}</dt>
          <dd className="font-medium text-text-primary">
            {Number(o.deliveryFee).toLocaleString()} MMK
          </dd>
        </div>
        <div className="flex items-center justify-between border-t border-border-card pt-2.5 text-base font-bold text-text-primary">
          <dt>{t('Total', 'စုစုပေါင်း')}</dt>
          <dd>{Number(o.totalAmount).toLocaleString()} MMK</dd>
        </div>
        <div className="flex items-center justify-between pt-1 text-xs">
          <dt className="text-text-secondary">
            {cod ? 'COD' : o.paymentMethod === 'KPay' ? 'KBZPay' : o.paymentMethod}
          </dt>
          <dd>
            <Badge variant={paid ? 'success' : s.payment === 'review' ? 'warning' : 'neutral'}>
              {label(s.payment)}
            </Badge>
          </dd>
        </div>
        {paid && !!s.refunded && (
          <div className="flex items-center justify-between border-t border-border-card pt-2 text-xs text-text-secondary">
            <span>
              {t('Refunded', 'ပြန်အမ်းပြီး')} {s.refunded.toLocaleString()} MMK
            </span>
            <strong className="text-text-primary">
              {t('Net', 'လက်ကျန်')} {net.toLocaleString()} MMK
            </strong>
          </div>
        )}
      </dl>

      {o.legacy && (
        <ToastBanner
          kind="warning"
          message={t('Historical order. Owner review required.', 'အော်ဒါဟောင်းကို ပိုင်ရှင်စစ်ရန်')}
        />
      )}

      {error && <ToastBanner kind="error" message={error} />}

      {/* Submit payment proof */}
      {!o.legacy && pending && !cod && ['due', 'rejected'].includes(s.payment) && (
        <form
          className="space-y-3 rounded-ds-md border border-border-card bg-surface p-4"
          onSubmit={async (e) => {
            e.preventDefault()
            const d = new FormData(e.currentTarget)
            setUploading(true)
            setError('')
            try {
              const image = await compress(d.get('image') as File)
              await act('submit', {
                reference: d.get('reference'),
                amount: Number(d.get('amount')),
                image,
              })
            } catch {
              setError(t('Use a smaller, clear screenshot (up to 8 MB).', '၈ MB အောက်ပုံကို သုံးပါ'))
            } finally {
              setUploading(false)
            }
          }}
        >
          <h3 className="text-sm font-semibold text-text-primary">
            {t('Payment verification', 'ငွေလွှဲ အထောက်အထား')}
          </h3>
          {s.payment === 'rejected' && o.events.at(-1)?.data.reason && (
            <ToastBanner kind="error" message={String(o.events.at(-1)?.data.reason)} />
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {transfer}
            {amount}
          </div>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-label">{t('Screenshot', 'ငွေလွှဲပုံ')}</span>
            <input
              type="file"
              required
              name="image"
              accept="image/jpeg,image/png,image/webp"
              className="block w-full rounded-ds-md border border-border-control bg-surface px-3 py-2 text-sm"
            />
          </label>
          <Button type="submit" disabled={uploading}>
            {t('Submit evidence', 'အထောက်အထား တင်မည်')}
          </Button>
        </form>
      )}

      {/* Verify payment proof */}
      {manager && s.payment === 'review' && proofEvent && (
        <div className="space-y-3 rounded-ds-md border border-warning/25 bg-[var(--color-warning-soft)]/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-text-primary">
                {t('Review payment proof', 'ငွေလွှဲပုံ စစ်ဆေးရန်')}
              </h3>
              <p className="text-xs tabular-nums text-text-secondary">
                {proofEvent.data.reference} · {proofEvent.data.amount} MMK
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={async () => {
                try {
                  setProof(await manualApi(o.businessId).evidence(o.id, proofEvent.id))
                } catch {
                  setError(t('Cannot load screenshot', 'ပုံဖွင့်၍မရပါ'))
                }
              }}
            >
              {t('View screenshot', 'ငွေလွှဲပုံကြည့်ရန်')}
            </Button>
          </div>
          {proof && (
            <div className="space-y-3">
              <img
                alt={label('submit')}
                src={'data:image/jpeg;base64,' + proof}
                className="max-h-96 w-full rounded-ds-md border border-border-card bg-surface object-contain"
              />
              <form
                className="space-y-3 rounded-ds-md border border-border-card bg-surface p-3.5"
                onSubmit={(e) => {
                  e.preventDefault()
                  const d = new FormData(e.currentTarget)
                  void act('verify', {
                    amount: Number(d.get('amount')),
                    account: d.get('account'),
                  })
                }}
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  {field(
                    'account',
                    t('Receiving account checked (nickname only)', 'စစ်ပြီးသော အကောင့်အမည်'),
                  )}
                  {amount}
                </div>
                <Button type="submit">{t('Verify transfer', 'ငွေလွှဲ အတည်ပြုမည်')}</Button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Reject / fail / withdraw */}
      {manager && (['review'].includes(s.payment) || s.shipping === 'sent' || s.pending) && (
        <form
          className="space-y-3 rounded-ds-md border border-border-card bg-surface p-4"
          onSubmit={(e) => {
            e.preventDefault()
            void act(s.pending ? 'voidRefund' : s.shipping === 'sent' ? 'fail' : 'reject', {
              reason: new FormData(e.currentTarget).get('reason'),
            })
          }}
        >
          {reason}
          <Button type="submit" variant="outline">
            {s.pending
              ? t('Withdraw request', 'တောင်းဆိုမှု ပယ်မည်')
              : s.shipping === 'sent'
                ? label('fail')
                : t('Reject proof', 'ငွေလွှဲပုံ ပယ်မည်')}
          </Button>
        </form>
      )}

      {/* Primary workflow actions */}
      {manager && !s.pending && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {pending &&
              (cod || paid) &&
              button('confirm', t('Confirm and deduct stock', 'အတည်ပြုပြီး လက်ကျန်နုတ်မည်'), 'default')}
            {pending && paid && !s.waiting && button('wait', t('Wait for restock', 'ပစ္စည်းစောင့်မည်'))}
            {o.orderStatus === 'Confirmed' &&
              button('pack', t('Mark packed', 'ထုပ်ပိုးပြီး'), 'default')}
            {s.shipping === 'sent' && button('deliver', t('Mark delivered', 'ပို့ပြီး'), 'default')}
            {s.shipping === 'failed' && button('return', t('Request return', 'ပြန်လက်ခံရန်'))}
            {s.shipping === 'returning' && button('receive', label('receive'))}
            {o.orderStatus === 'Delivered' &&
              cod &&
              s.payment === 'due' &&
              button('collect', label('collect'), 'default')}
            {s.payment === 'courier' && button('settle', label('settle'), 'default')}
          </div>

          {packed && (!s.shipping || s.shipping === 'failed') && (
            <form
              className="space-y-3 rounded-ds-md border border-border-card bg-surface p-4"
              onSubmit={(e) => {
                e.preventDefault()
                void act('dispatch', Object.fromEntries(new FormData(e.currentTarget)))
              }}
            >
              <h3 className="text-sm font-semibold text-text-primary">
                {s.shipping ? t('Retry delivery', 'ပြန်ပို့မည်') : label('dispatch')}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {field('courier', t('Courier', 'ပို့ဆောင်သူ'))}
                {field('tracking', t('Tracking number', 'ပါဆယ်နံပါတ်'))}
              </div>
              <Button type="submit">
                {s.shipping ? t('Retry delivery', 'ပြန်ပို့မည်') : label('dispatch')}
              </Button>
            </form>
          )}

          {s.shipping === 'received' && (
            <form
              className="space-y-3 rounded-ds-md border border-border-card bg-surface p-4"
              onSubmit={(e) => {
                e.preventDefault()
                const d = new FormData(e.currentTarget)
                const counts = (prefix: string) =>
                  Object.fromEntries(
                    o.items.map((i) => [i.productId, Number(d.get(prefix + i.id))]),
                  )
                void act('inspect', {
                  warehouseId: d.get('warehouseId'),
                  reason: d.get('reason'),
                  sellable: counts('good'),
                  damaged: counts('bad'),
                })
              }}
            >
              <h3 className="text-sm font-semibold text-text-primary">
                {t('Inspect returned items', 'ပြန်ရပစ္စည်း စစ်ဆေးရန်')}
              </h3>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-label">
                  {t('Receiving location', 'လက်ခံသည့်နေရာ')}
                </span>
                <select required name="warehouseId" className="field-control">
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </label>
              {o.items.map((i) => {
                const expected = i.quantity - (s.excluded?.[i.productId] ?? 0)
                const received = (returns['good' + i.id] ?? 0) + (returns['bad' + i.id] ?? 0)
                return (
                  <fieldset
                    key={i.id}
                    className="space-y-2 rounded-ds-sm border border-border-card bg-surface-shell/60 p-3 text-sm"
                  >
                    <legend className="px-1 font-semibold text-text-primary">
                      {i.productName} × {expected}
                    </legend>
                    <div className="grid grid-cols-2 gap-3">
                      {['good', 'bad'].map((k) => (
                        <label
                          key={k}
                          className="space-y-1 text-xs font-medium text-text-secondary"
                        >
                          <span>
                            {k === 'good' ? t('Sellable', 'ရောင်းနိုင်') : t('Damaged', 'ပျက်စီး')}
                          </span>
                          <Input
                            type="number"
                            required
                            min={0}
                            max={expected}
                            name={k + i.id}
                            onChange={(e) =>
                              setReturns({ ...returns, [k + i.id]: Number(e.target.value) })
                            }
                          />
                        </label>
                      ))}
                    </div>
                    <p className="text-xs text-text-secondary">
                      {t('Received', 'ရရှိ')} {received} · {t('Missing', 'ပျောက်ဆုံး')}{' '}
                      {expected - received}
                    </p>
                  </fieldset>
                )
              })}
              {reason}
              <Button type="submit">{t('Restock inspected items', 'စစ်ပြီးပစ္စည်း ထည့်မည်')}</Button>
            </form>
          )}

          {(pending || packed || o.orderStatus === 'Confirmed') &&
            !s.shipping &&
            s.payment !== 'review' && (
              <details className="rounded-ds-md border border-border-card bg-surface px-4 py-2.5">
                <summary className="cursor-pointer text-sm font-medium text-danger">
                  {t('Cancel order', 'အော်ဒါပယ်ရန်')}
                </summary>
                <div className="mt-3 border-t border-border-card pt-3">
                  {button('cancel', t('Confirm cancellation', 'ပယ်ဖျက်မည်'), 'destructive')}
                </div>
              </details>
            )}

          {paid && net > 0 && ['Pending', 'Cancelled', 'Delivered'].includes(o.orderStatus) && (
            <details className="rounded-ds-md border border-border-card bg-surface px-4 py-2.5">
              <summary className="cursor-pointer text-sm font-medium text-text-primary">
                {t('Full or partial refund', 'ငွေပြန်အမ်းရန်')}
              </summary>
              <form
                className="mt-3 space-y-3 border-t border-border-card pt-3"
                onChange={() => setQuote(undefined)}
                onSubmit={async (e) => {
                  e.preventDefault()
                  const d = new FormData(e.currentTarget)
                  const input = {
                    units: Object.fromEntries(
                      o.items.map((i) => [i.productId, Number(d.get(i.id))]),
                    ),
                    fee: d.get('fee') === 'auto' ? undefined : d.get('fee') === 'yes',
                    reason: d.get('reason') || undefined,
                  }
                  const result = await act('quote', input)
                  if (result) setQuote({ result, input })
                }}
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  {o.items.map((i) => (
                    <label key={i.id} className="block space-y-1 text-sm">
                      <span className="font-medium text-label">{i.productName}</span>
                      <Input
                        type="number"
                        name={i.id}
                        min={0}
                        max={i.quantity - (s.units?.[i.productId] ?? 0)}
                        defaultValue={0}
                      />
                    </label>
                  ))}
                  <label className="block space-y-1 text-sm">
                    <span className="font-medium text-label">{t('Delivery fee', 'ပို့ခ')}</span>
                    <select name="fee" className="field-control">
                      <option value="auto">{t('Automatic', 'အလိုအလျောက်')}</option>
                      <option value="yes">{t('Include', 'ထည့်မည်')}</option>
                      <option value="no">{t('Exclude', 'မထည့်ပါ')}</option>
                    </select>
                  </label>
                  <label className="block space-y-1 text-sm">
                    <span className="font-medium text-label">
                      {t('Override reason', 'ပြင်ဆင်ရခြင်း')}
                    </span>
                    <Input name="reason" />
                  </label>
                </div>
                <Button type="submit" variant="outline">
                  {t('Calculate refund', 'ပြန်အမ်းငွေတွက်မည်')}
                </Button>
              </form>
              {quote && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-ds-md border border-[var(--color-suite)]/25 bg-[var(--color-suite-soft)] p-3 text-sm">
                  <div>
                    <strong className="text-text-primary tabular-nums">
                      {quote.result.amount.toLocaleString()} MMK
                    </strong>
                    <p className="text-xs text-text-secondary">
                      {t('Discount', 'လျှော့စျေး')} −{quote.result.discount.toLocaleString()} ·{' '}
                      {t('Delivery', 'ပို့ခ')} +{quote.result.fee.toLocaleString()}
                    </p>
                  </div>
                  <Button type="button" onClick={() => act('request', quote.input)}>
                    {t('Request refund', 'ငွေပြန်အမ်းရန် တင်မည်')}
                  </Button>
                </div>
              )}
            </details>
          )}
        </div>
      )}

      {manager && s.pending && (
        <form
          className="space-y-3 rounded-ds-md border border-warning/25 bg-[var(--color-warning-soft)]/50 p-4"
          onSubmit={(e) => {
            e.preventDefault()
            const d = new FormData(e.currentTarget)
            void act('refund', { amount: Number(d.get('amount')), reference: d.get('reference') })
          }}
        >
          <p className="text-sm font-medium text-text-primary">
            {t(
              'After refunding outside Ordexa, record the transfer',
              'ပြင်ပတွင် ငွေပြန်အမ်းပြီးမှ မှတ်တမ်းတင်ပါ',
            )}{' '}
            · <strong className="tabular-nums">{s.pending.amount.toLocaleString()} MMK</strong>
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {transfer}
            {amount}
          </div>
          <Button type="submit">{t('Record refund', 'ပြန်အမ်းငွေ မှတ်မည်')}</Button>
        </form>
      )}

      {/* History timeline */}
      <details className="rounded-ds-md border border-border-card bg-surface px-4 py-2.5">
        <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium text-text-primary">
          <History size={15} className="text-[var(--color-suite)]" aria-hidden />
          {t('History', 'မှတ်တမ်း')} ({timeline.length})
        </summary>
        <ol className="mt-3 divide-y divide-border-card border-t border-border-card text-sm">
          {timeline.map((e) => (
            <li key={e.id} className="py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-medium text-text-primary">{label(e.kind)}</span>
                <span className="text-xs text-text-secondary">{e.actor}</span>
              </div>
              <p className="mt-0.5 text-xs tabular-nums text-text-secondary">
                {new Date(e.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Yangon' })}
                {[
                  e.data.reason,
                  e.data.reference,
                  e.data.amount,
                  e.data.courier,
                  e.data.tracking,
                ].filter(Boolean).length > 0 &&
                  ' · ' +
                    [
                      e.data.reason,
                      e.data.reference,
                      e.data.amount,
                      e.data.courier,
                      e.data.tracking,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
              </p>
            </li>
          ))}
        </ol>
      </details>
      {!staff && <OrderPhotos shop={o.businessId} parent={o.id} t={t} images={o.images} />}
    </WorkspaceCard>
  )
}
