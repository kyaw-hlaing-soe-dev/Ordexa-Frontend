import { MapPin, Phone, Package, Truck } from 'lucide-react'
import { useState } from 'react'
import { compress, manualApi, type Receipt, type Quote } from '../api/manual'
import type { Translate } from './manual-entry'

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
  const s = o.workflow,
    pending = o.orderStatus === 'Pending',
    packed = o.orderStatus === 'Processing',
    cod = o.paymentMethod === 'Cash on Delivery',
    paid = ['paid', 'settled'].includes(s.payment)
  const [proof, setProof] = useState(''),
    [error, setError] = useState(''),
    [uploading, setUploading] = useState(false)
  const [quote, setQuote] = useState<{ input: object; result: Quote }>()
  const [returns, setReturns] = useState<Record<string, number>>({})
  const manager = !staff && !o.legacy
  const label = (key: string) => statusLabel(t, key)
  const button = (action: string, title: string, primary = false) => (
    <button type="button" className={primary ? 'primary' : ''} onClick={() => act(action)}>
      {title}
    </button>
  )
  const field = (name: string, title: string, type = 'text') => (
    <label>
      {title}
      <input required name={name} type={type} min={1} />
    </label>
  )
  const reason = field('reason', t('Reason', 'အကြောင်းပြချက်'))
  const transfer = field('reference', t('Transaction ID', 'ငွေလွှဲနံပါတ်'))
  const amount = field('amount', t('Actual amount (MMK)', 'ငွေပမာဏ (MMK)'), 'number')
  const proofEvent = o.events.filter((e) => e.kind === 'submit').at(-1)
  const net = Number(o.totalAmount) - (s.refunded ?? 0)
  return (
    <section className="order-detail">
      <div className="order-split">
        <small>
          #{o.orderNumber}
          {o.source === 'Telegram Bot' && ' · Telegram'}
        </small>
        <span className="stage" data-stage={s.shipping ?? o.orderStatus}>
          {label(s.shipping ?? o.orderStatus)}
        </span>
      </div>
      <div>
        <h2>{o.customerName}</h2>
        <div className="contact-line">
          <Phone size={15} />
          <a href={'tel:' + o.phone.replace(/[^+0-9]/g, '')}>{o.phone}</a>
        </div>
        <div className="contact-line">
          <MapPin size={15} />
          {o.deliveryAddress}
        </div>
        {o.notes && <p className="mt-2 rounded-lg bg-neutral-100 p-2">{o.notes}</p>}
      </div>
      <div className="order-lines">
        {o.items.map((i) => (
          <div className="order-split" key={i.id}>
            <span className="flex items-center gap-3">
              <Package size={18} />
              <span>
                {i.productName}
                <small>
                  {i.quantity} × {Number(i.unitPrice).toLocaleString()}{' '}
                  {s.excluded?.[i.productId] && pending
                    ? ' · ' + t('To ship', 'ပို့ရန်') + ' ' + (i.quantity - s.excluded[i.productId])
                    : ''}
                </small>
              </span>
            </span>
            <strong>{Number(i.lineTotal).toLocaleString()}</strong>
          </div>
        ))}
      </div>
      <div className="order-summary">
        <div className="order-split">
          <span>{t('Subtotal', 'ပစ္စည်းတန်ဖိုး')}</span>
          {Number(o.subtotal).toLocaleString()}
        </div>
        {Number(o.discount) > 0 && (
          <div className="order-split">
            <span>{t('Discount', 'လျှော့စျေး')}</span>−{Number(o.discount).toLocaleString()}
          </div>
        )}
        <div className="order-split">
          <span>{t('Delivery fee', 'ပို့ခ')}</span>
          {Number(o.deliveryFee).toLocaleString()}
        </div>
        <div className="order-split order-total">
          <strong>{t('Total', 'စုစုပေါင်း')}</strong>
          <strong>{Number(o.totalAmount).toLocaleString()} MMK</strong>
        </div>
        <div className="order-split">
          <span>{cod ? 'COD' : o.paymentMethod === 'KPay' ? 'KBZPay' : o.paymentMethod}</span>
          <strong>{label(s.payment)}</strong>
        </div>
        {paid && !!s.refunded && (
          <p>
            {t('Refunded', 'ပြန်အမ်းပြီး')} {s.refunded.toLocaleString()} · {t('Net', 'လက်ကျန်')}{' '}
            {net.toLocaleString()} MMK
          </p>
        )}
      </div>
      {s.courier && (
        <div className="contact-line">
          <Truck size={17} />
          {s.courier} · {s.tracking}
        </div>
      )}
      {s.waiting && pending && label('wait')}
      {o.legacy && <p>{t('Historical order. Owner review required.', 'အော်ဒါဟောင်းကို ပိုင်ရှင်စစ်ရန်')}</p>}
      {!o.legacy && pending && !cod && ['due', 'rejected'].includes(s.payment) && (
        <form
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
          {s.payment === 'rejected' && o.events.at(-1)?.data.reason}
          {transfer}
          {amount}
          <label>
            {t('Screenshot', 'ငွေလွှဲပုံ')}
            <input type="file" required name="image" accept="image/jpeg,image/png,image/webp" />
          </label>
          <button disabled={uploading} className="primary">
            {t('Submit evidence', 'အထောက်အထား တင်မည်')}
          </button>
        </form>
      )}
      {manager && s.payment === 'review' && proofEvent && (
        <>
          <p>
            {proofEvent.data.reference} · {proofEvent.data.amount} MMK
          </p>
          <button
            type="button"
            onClick={async () => {
              try {
                setProof(await manualApi(o.businessId).evidence(o.id, proofEvent.id))
              } catch {
                setError(t('Cannot load screenshot', 'ပုံဖွင့်၍မရပါ'))
              }
            }}
          >
            {t('View screenshot', 'ငွေလွှဲပုံကြည့်ရန်')}
          </button>
          {proof && (
            <>
              <img alt={label('submit')} src={'data:image/jpeg;base64,' + proof} />
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const d = new FormData(e.currentTarget)
                  void act('verify', { amount: Number(d.get('amount')), account: d.get('account') })
                }}
              >
                {field(
                  'account',
                  t('Receiving account checked (nickname only)', 'စစ်ပြီးသော အကောင့်အမည်'),
                )}
                {amount}
                <button className="primary">{t('Verify transfer', 'ငွေလွှဲ အတည်ပြုမည်')}</button>
              </form>
            </>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      {manager && (['review'].includes(s.payment) || s.shipping === 'sent' || s.pending) && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void act(s.pending ? 'voidRefund' : s.shipping === 'sent' ? 'fail' : 'reject', {
              reason: new FormData(e.currentTarget).get('reason'),
            })
          }}
        >
          {reason}
          <button>
            {s.pending
              ? t('Withdraw request', 'တောင်းဆိုမှု ပယ်မည်')
              : s.shipping === 'sent'
                ? label('fail')
                : t('Reject proof', 'ငွေလွှဲပုံ ပယ်မည်')}
          </button>
        </form>
      )}
      {manager && !s.pending && (
        <>
          {pending &&
            (cod || paid) &&
            button('confirm', t('Confirm and deduct stock', 'အတည်ပြုပြီး လက်ကျန်နုတ်မည်'), true)}
          {pending && paid && !s.waiting && button('wait', t('Wait for restock', 'ပစ္စည်းစောင့်မည်'))}
          {o.orderStatus === 'Confirmed' && button('pack', t('Mark packed', 'ထုပ်ပိုးပြီး'), true)}
          {(pending || packed || o.orderStatus === 'Confirmed') &&
            !s.shipping &&
            s.payment !== 'review' && (
              <details>
                <summary>{t('Cancel order', 'အော်ဒါပယ်ရန်')}</summary>
                {button('cancel', t('Confirm cancellation', 'ပယ်ဖျက်မည်'))}
              </details>
            )}
          {packed && (!s.shipping || s.shipping === 'failed') && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void act('dispatch', Object.fromEntries(new FormData(e.currentTarget)))
              }}
            >
              {field('courier', t('Courier', 'ပို့ဆောင်သူ'))}
              {field('tracking', t('Tracking number', 'ပါဆယ်နံပါတ်'))}
              <button className="primary">
                {s.shipping ? t('Retry delivery', 'ပြန်ပို့မည်') : label('dispatch')}
              </button>
            </form>
          )}
          {s.shipping === 'sent' && button('deliver', t('Mark delivered', 'ပို့ပြီး'), true)}
          {s.shipping === 'failed' && button('return', t('Request return', 'ပြန်လက်ခံရန်'))}
          {s.shipping === 'returning' && button('receive', label('receive'))}
          {s.shipping === 'received' && (
            <form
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
              <label>
                {t('Receiving location', 'လက်ခံသည့်နေရာ')}
                <select required name="warehouseId">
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
                  <fieldset key={i.id}>
                    {i.productName} × {expected}
                    {['good', 'bad'].map((k) => (
                      <label key={k}>
                        {k === 'good' ? t('Sellable', 'ရောင်းနိုင်') : t('Damaged', 'ပျက်စီး')}
                        <input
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
                    {t('Received', 'ရရှိ')} {received} · {t('Missing', 'ပျောက်ဆုံး')}{' '}
                    {expected - received}
                  </fieldset>
                )
              })}
              {reason}
              <button>{t('Restock inspected items', 'စစ်ပြီးပစ္စည်း ထည့်မည်')}</button>
            </form>
          )}
          {o.orderStatus === 'Delivered' &&
            cod &&
            s.payment === 'due' &&
            button('collect', label('collect'))}
          {s.payment === 'courier' && button('settle', label('settle'))}
          {paid && net > 0 && ['Pending', 'Cancelled', 'Delivered'].includes(o.orderStatus) && (
            <details>
              <summary>{t('Full or partial refund', 'ငွေပြန်အမ်းရန်')}</summary>
              <form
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
                {o.items.map((i) => (
                  <label key={i.id}>
                    {i.productName}
                    <input
                      type="number"
                      name={i.id}
                      min={0}
                      max={i.quantity - (s.units?.[i.productId] ?? 0)}
                      defaultValue={0}
                    />
                  </label>
                ))}
                <label>
                  {t('Delivery fee', 'ပို့ခ')}
                  <select name="fee">
                    <option value="auto">{t('Automatic', 'အလိုအလျောက်')}</option>
                    <option value="yes">{t('Include', 'ထည့်မည်')}</option>
                    <option value="no">{t('Exclude', 'မထည့်ပါ')}</option>
                  </select>
                </label>
                <label>
                  {t('Override reason', 'ပြင်ဆင်ရခြင်း')}
                  <input name="reason" />
                </label>
                <button>{t('Calculate refund', 'ပြန်အမ်းငွေတွက်မည်')}</button>
              </form>
              {quote && (
                <button type="button" onClick={() => act('request', quote.input)}>
                  {t('Request refund', 'ငွေပြန်အမ်းရန် တင်မည်')} · {quote.result.amount.toLocaleString()}{' '}
                  MMK
                  <small>
                    {t('Discount', 'လျှော့စျေး')} −{quote.result.discount.toLocaleString()} ·{' '}
                    {t('Delivery', 'ပို့ခ')} +{quote.result.fee.toLocaleString()}
                  </small>
                </button>
              )}
            </details>
          )}
        </>
      )}
      {manager && s.pending && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const d = new FormData(e.currentTarget)
            void act('refund', { amount: Number(d.get('amount')), reference: d.get('reference') })
          }}
        >
          {t(
            'After refunding outside Ordexa, record the transfer',
            'ပြင်ပတွင် ငွေပြန်အမ်းပြီးမှ မှတ်တမ်းတင်ပါ',
          )}{' '}
          · {s.pending.amount.toLocaleString()} MMK
          {transfer}
          {amount}
          <button>{t('Record refund', 'ပြန်အမ်းငွေ မှတ်မည်')}</button>
        </form>
      )}
      <details>
        <summary>{t('History', 'မှတ်တမ်း')}</summary>
        {[
          ...o.events,
          ...o.history.map((h) => ({
            id: h.id,
            actor: h.actor,
            kind: h.status,
            createdAt: h.timestamp,
            data: {} as Receipt['events'][number]['data'],
          })),
        ]
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map((e) => (
            <div key={e.id}>
              {label(e.kind)} · {e.actor}
              <small>
                {new Date(e.createdAt).toLocaleString('en-GB', { timeZone: 'Asia/Yangon' })} ·{' '}
                {[e.data.reason, e.data.reference, e.data.amount, e.data.courier, e.data.tracking]
                  .filter(Boolean)
                  .join(' · ')}
              </small>
            </div>
          ))}
      </details>
    </section>
  )
}
