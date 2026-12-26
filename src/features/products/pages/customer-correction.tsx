import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { Pagination } from '@/shared/components/data-table/data-table'
import { listCustomers } from '../api/customers.api'
import {
  profile,
  applyCorrection,
  previewCorrection,
  type Profile,
  type PastOrder,
  type Change,
} from '../api/shop.api'
import type { Props } from './customer-props'
type Options = Props & { from: Profile; order?: PastOrder; cancel: () => void }
const cash = (s: string) => BigInt(s).toLocaleString('en-US') + ' MMK'
export function Correction(props: Options) {
  const { shop, t, from, cancel, order } = props
  const [q, search] = useState(order ? '' : from.phone || from.name)
  const [page, go] = useState(1)
  const [target, choose] = useState('')
  const results = useQuery({
    queryKey: ['businesses', shop, 'customers', 'select', q, page],
    queryFn: () => listCustomers(shop, q, page, 10),
    enabled: !target,
    retry: false,
  })
  const buyer = useQuery({
    queryKey: ['businesses', shop, 'customers', 'target', target],
    queryFn: () => profile(shop, target),
    enabled: !!target,
    retry: false,
    refetchOnWindowFocus: false,
  })
  return (
    <WorkspaceCard contentClassName="space-y-4">
      <h2 className="type-section">
        {order
          ? t('Reassign order', 'အော်ဒါပြောင်းရန်') + ' · ' + order.number
          : t('Merge profiles', 'မှတ်တမ်းပေါင်းရန်')}
      </h2>
      <p>
        {t('From', 'မူလ')} · {from.name} · {from.phone}
      </p>
      {!target ? (
        <>
          <label>
            {t('Find destination customer', 'လက်ခံမည့် ဖောက်သည်ရှာရန်')}
            <Input
              type="search"
              maxLength={120}
              value={q}
              onChange={(e) => {
                search(e.target.value)
                go(1)
              }}
            />
          </label>
          {results.isError ? (
            <Button onClick={() => results.refetch()}>{t('Retry', 'ထပ်ကြိုးစားပါ')}</Button>
          ) : results.data ? (
            <>
              {results.data.items
                .filter((c) => c.id !== from.id)
                .map((c) => (
                  <button
                    className="block min-h-12 w-full border-b py-2 text-left hover:bg-surface-shell"
                    key={c.id}
                    onClick={() => choose(c.id)}
                  >
                    <strong>{c.name}</strong> · {c.phone || '—'} · {c.address || '—'}
                  </button>
                ))}
              {!results.data.items.some((c) => c.id !== from.id) && (
                <p>{t('No other matches. Change the search.', 'အခြားဖောက်သည်မတွေ့ပါ။ ပြန်ရှာပါ။')}</p>
              )}
              <Pagination
                page={page}
                pages={Math.ceil(results.data.total / 10)}
                onChange={go}
                previous={t('Previous', 'ရှေ့သို့')}
                next={t('Next', 'နောက်သို့')}
              />
            </>
          ) : (
            <p>{t('Searching…', 'ရှာနေသည်…')}</p>
          )}
        </>
      ) : (
        <>
          <Button variant="outline" onClick={() => choose('')}>
            {t('Choose another customer', 'အခြားဖောက်သည်ရွေးရန်')}
          </Button>
          {buyer.isError ? (
            <p role="alert">{t('Profile unavailable', 'မှတ်တမ်း မရပါ')}</p>
          ) : buyer.data ? (
            <Review key={buyer.data.id} {...props} to={buyer.data} />
          ) : (
            <p>{t('Loading…', 'ခဏစောင့်ပါ…')}</p>
          )}
        </>
      )}
      <Button variant="ghost" onClick={cancel}>
        {t('Cancel', 'မလုပ်တော့ပါ')}
      </Button>
    </WorkspaceCard>
  )
}
function Review({ from, to, order, t, shop, done }: Options & { to: Profile }) {
  const pair = [to, from]
  const addresses = pair
    .flatMap((c) => c.addresses)
    .filter((a, i, list) => list.findIndex((b) => b.value === a.value && b.label === a.label) === i)
  const [keep, setKeep] = useState(addresses)
  const [name, setName] = useState(to.name)
  const [phone, setPhone] = useState(to.phone)
  const [reason, setReason] = useState('')
  const change: Change = {
    targetId: to.id,
    targetVersion: to.version,
    sourceVersion: from.version,
    reason,
    ...(order
      ? { orderId: order.id, orderVersion: order.version }
      : { addresses: keep, name, phone }),
  }
  const preview = useMutation({
    mutationFn: (data: Change) => previewCorrection(shop, from.id, data),
  })
  const confirm = useMutation({
    mutationFn: () => applyCorrection(shop, from.id, preview.variables!, preview.data!.preview),
    onSuccess: () => done(to.id),
  })
  const report = preview.data
  return (
    <>
      <div className="grid gap-3 @xl:grid-cols-2">
        {pair.map((c, i) => (
          <div className="rounded-lg border p-4" key={c.id}>
            <p className="type-secondary">{i ? t('Source', 'မူလ') : t('Destination', 'လက်ခံမည့်သူ')}</p>
            <strong>{c.name}</strong> · {c.phone || '—'}
            <p>
              {c.history.count} {t('orders', 'အော်ဒါ')} · {cash(c.history.net)}
            </p>
            {c.addresses.map((a, j) => (
              <p key={j}>
                {a.label} · {a.value}
              </p>
            ))}
          </div>
        ))}
      </div>
      <fieldset className="space-y-3" disabled={!!report || preview.isPending}>
        {!order && (
          <>
            <div className="grid gap-3 @xl:grid-cols-2">
              <label>
                {t('Keep name', 'သိမ်းမည့်အမည်')}
                <select
                  className="block min-h-11 w-full rounded-md border border-neutral-500 px-2"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                >
                  {pair.map((c) => (
                    <option key={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label>
                {t('Primary phone', 'အဓိကဖုန်း')}
                <select
                  className="block min-h-11 w-full rounded-md border border-neutral-500 px-2"
                  value={phone ?? ''}
                  onChange={(e) => setPhone(e.target.value || null)}
                >
                  {pair.map((c) => (
                    <option key={c.id} value={c.phone ?? ''}>
                      {c.phone || '—'}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {addresses.length > 0 && (
              <p className="font-semibold">{t('Addresses to keep', 'သိမ်းမည့်လိပ်စာများ')}</p>
            )}
            {addresses.map((a, i) => {
              const checked = keep.some((b) => b.value === a.value && b.label === a.label)
              const rest = keep.filter((b) => b.value !== a.value || b.label !== a.label)
              return (
                <div className="flex flex-wrap items-center justify-between gap-2" key={i}>
                  <label className="flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => setKeep(checked ? rest : [...keep, a])}
                    />
                    {a.label} · {a.value}
                  </label>
                  {checked &&
                    (rest.length !== keep.length &&
                    keep[0]?.label === a.label &&
                    keep[0]?.value === a.value ? (
                      <strong>{t('Default', 'မူလ')}</strong>
                    ) : (
                      <Button variant="outline" onClick={() => setKeep([a, ...rest])}>
                        {t('Make default', 'မူလအဖြစ်ထားရန်')}
                      </Button>
                    ))}
                </div>
              )
            })}
          </>
        )}
        <label className="block">
          {t('Reason', 'အကြောင်းပြချက်')}
          <Input maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
        </label>
      </fieldset>
      {report ? (
        <div className="space-y-2 rounded-lg border border-neutral-600 p-4">
          <h3 className="font-semibold">{t('Review changes', 'အပြောင်းအလဲများကို စစ်ဆေးပါ')}</h3>
          <p>
            {t('Moving', 'ပြောင်းမည်')} · {report.count} {t('orders', 'အော်ဒါ')} · {cash(report.net)} ·{' '}
            {t('Net payments', 'ပေးငွေ')} {cash(report.paid)}
          </p>
          <p>
            {to.name} · {t('After correction', 'ပြင်ပြီးနောက်')} · {report.combinedCount}{' '}
            {t('orders', 'အော်ဒါ')} · {cash(report.combinedNet)} · {t('Net payments', 'ပေးငွေ')}{' '}
            {cash(report.combinedPaid)}
          </p>
          {!order && (
            <p>{t('The source profile will leave the directory.', 'မူလမှတ်တမ်းကို စာရင်းမှဖယ်မည်။')}</p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={confirm.isPending || confirm.isError}
              onClick={() => confirm.mutate()}
            >
              {order
                ? t('Confirm reassignment', 'ပြောင်းရန်အတည်ပြုပါ')
                : t('Confirm merge', 'ပေါင်းရန်အတည်ပြုပါ')}
            </Button>
            <Button
              disabled={confirm.isPending}
              variant="outline"
              onClick={() => {
                preview.reset()
                confirm.reset()
              }}
            >
              {t('Revise', 'ပြန်ပြင်ရန်')}
            </Button>
          </div>
        </div>
      ) : (
        <Button
          disabled={preview.isPending || !reason.trim()}
          onClick={() => preview.mutate(change)}
        >
          {t('Preview changes', 'အပြောင်းအလဲကြည့်ရန်')}
        </Button>
      )}
      {(confirm.isError || preview.isError) && (
        <p role="alert">
          {t('Check the latest profiles before retrying.', 'မှတ်တမ်းများပြန်စစ်ပြီး ထပ်ကြိုးစားပါ။')}
        </p>
      )}
    </>
  )
}
