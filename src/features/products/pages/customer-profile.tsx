import { customerOrderStatus, addressLabel } from '@/shared/lib/customer-labels'
import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Link } from 'react-router'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { StatCard } from '@/shared/components/common/stat-card'
import { DataTable, Pagination, TableToolbar } from '@/shared/components/data-table/data-table'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { profile, saveCustomer, type Buyer, type PastOrder, type Address } from '../api/shop.api'
import { deleteCustomer } from '../api/customers.api'
import { Correction } from './customer-correction'

import type { Props } from './customer-props'
const mmk = (value: string) => BigInt(value).toLocaleString('en-US') + ' MMK'
const date = (value: string) => new Date(value).toLocaleString('en-GB', { timeZone: 'Asia/Yangon' })
export function Editor({
  shop,
  t,
  buyer,
  cancel,
  done,
}: Props & { buyer?: Buyer; cancel: () => void }) {
  const [book, setBook] = useState<Address[]>(buyer?.addresses ?? [{ label: 'Home', value: '' }])
  const save = useMutation({
    mutationFn: (form: FormData) =>
      saveCustomer(
        shop,
        {
          name: String(form.get('name')).trim(),
          phone: String(form.get('phone')).trim() || (buyer ? null : undefined),
          version: buyer?.version,
          addresses: book.filter((a) => a.value.trim()),
        },
        buyer?.id,
      ),
    onSuccess: (c) => done(c?.id),
  })
  function edit(i: number, patch: Partial<Address>) {
    setBook(book.map((a, j) => (i === j ? { ...a, ...patch } : a)))
  }
  return (
    <WorkspaceCard>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          save.mutate(new FormData(e.currentTarget))
        }}
      >
        <h2 className="type-section">
          {buyer ? t('Edit customer', 'ဖောက်သည် ပြင်ရန်') : t('New customer', 'ဖောက်သည်အသစ်')}
        </h2>
        <div className="grid gap-3 @xl:grid-cols-2">
          <label>
            {t('Name', 'အမည်')}
            <Input name="name" required maxLength={180} defaultValue={buyer?.name} />
          </label>
          <label>
            {t('Phone', 'ဖုန်း')}
            <Input
              name="phone"
              type="tel"
              minLength={5}
              maxLength={32}
              defaultValue={buyer?.phone ?? ''}
            />
          </label>
        </div>
        <h3 className="font-semibold">{t('Saved addresses', 'သိမ်းထားသောလိပ်စာများ')}</h3>
        {book.map((a, i) => (
          <fieldset
            key={i}
            className="grid gap-2 rounded-lg border bg-surface-shell p-4 @xl:grid-cols-[1fr_2fr]"
          >
            <legend className="px-2 text-sm font-medium">
              {i === 0 ? t('Default', 'မူလ') : i + 1}
            </legend>
            <label>
              {t('Label', 'အမျိုးအစား')}
              <Input
                value={addressLabel(t, a.label)}
                required={!!a.value}
                maxLength={60}
                onChange={(e) => edit(i, { label: e.target.value })}
              />
            </label>
            <label>
              {t('Address', 'လိပ်စာ')}
              <Input
                name={i === 0 ? 'address' : 'address' + i}
                value={a.value}
                required={!!buyer || book.length > 1}
                maxLength={500}
                onChange={(e) => edit(i, { value: e.target.value })}
              />
            </label>
            <div className="flex flex-wrap gap-2 @xl:col-span-2">
              {i > 0 && (
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setBook([a, ...book.filter((_, j) => i !== j)])}
                >
                  {t('Make default', 'မူလအဖြစ်ထားရန်')}
                </Button>
              )}
              <Button
                variant="ghost"
                type="button"
                onClick={() => setBook(book.filter((_, j) => j !== i))}
              >
                {t('Remove', 'ဖယ်ရန်')}
              </Button>
            </div>
          </fieldset>
        ))}
        <Button
          variant="outline"
          type="button"
          disabled={book.length >= 40}
          onClick={() => setBook([...book, { label: book.length ? 'Work' : 'Home', value: '' }])}
        >
          {t('Add address', 'လိပ်စာထည့်ရန်')}
        </Button>
        {save.isError && (
          <p role="alert">
            {t(
              'Could not save. Check the fields or reload to see recent changes.',
              'မသိမ်းနိုင်ပါ။ အချက်အလက်စစ်ပြီး ပြန်ဖွင့်ပါ။',
            )}
          </p>
        )}
        <div className="flex gap-2">
          <Button disabled={save.isPending}>{t('Save', 'သိမ်းရန်')}</Button>
          <Button type="button" variant="outline" onClick={cancel}>
            {t('Cancel', 'မလုပ်တော့ပါ')}
          </Button>
        </div>
      </form>
    </WorkspaceCard>
  )
}
export function CustomerProfile(props: Props & { id: string }) {
  const { shop, t, id, done } = props
  const [mode, set] = useState<'view' | 'merge' | 'edit' | 'delete' | PastOrder>('view')
  const [page, setPage] = useState(1)
  const result = useQuery({
    queryKey: ['businesses', shop, 'customers', 'profile', id, page],
    queryFn: () => profile(shop, id, page),
    retry: false,
    refetchOnWindowFocus: mode === 'view',
  })
  const remove = useMutation({
    mutationFn: () => deleteCustomer(shop, id),
    onSuccess: () => done(),
  })
  const cancel = () => {
    set('view')
    void result.refetch()
  }
  const c = result.data
  if (result.isError)
    return <Button onClick={cancel}>{t('Profile unavailable. Retry', 'ဖွင့်မရပါ။ ထပ်ကြိုးစားရန်')}</Button>
  if (!c) return <p role="status">{t('Loading…', 'ခဏစောင့်ပါ…')}</p>
  const h = c.history
  if (mode === 'edit')
    return (
      <Editor
        key={c.version}
        {...props}
        buyer={c}
        cancel={cancel}
        done={() => {
          done(id)
          cancel()
        }}
      />
    )
  if (mode === 'merge' || typeof mode === 'object')
    return (
      <Correction {...props} from={c} order={mode === 'merge' ? undefined : mode} cancel={cancel} />
    )
  const totals = [
    [t('Net purchases', 'အသားတင်ဝယ်ယူမှု'), h.net],
    [t('Net payments', 'အသားတင်ပေးငွေ'), h.paid],
    [t('Refunds paid', 'ပြန်အမ်းငွေ'), h.refunds],
    [t('Outstanding', 'ပေးရန်ကျန်ငွေ'), h.due],
  ]
  return (
    <>
      <WorkspaceCard contentClassName="space-y-4">
        <TableToolbar>
          <div>
            <h2 className="type-section">{c.name}</h2>
            <p>{c.phone || '—'}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => set('merge')}>
              {t('Merge profiles', 'မှတ်တမ်းပေါင်းရန်')}
            </Button>
            <Button onClick={() => set('edit')}>{t('Edit customer', 'ဖောက်သည် ပြင်ရန်')}</Button>
          </div>
        </TableToolbar>
        <div className="grid gap-3 border-t pt-3 @xl:grid-cols-2">
          {c.addresses.map((a, i) => (
            <div key={i}>
              <p className="type-secondary">
                {addressLabel(t, a.label)}
                {!i && ' · ' + t('Default', 'မူလ')}
              </p>
              <p>{a.value}</p>
            </div>
          ))}
          {!c.addresses.length && t('No saved addresses', 'လိပ်စာ မရှိသေးပါ')}
        </div>
      </WorkspaceCard>
      <div className="metric-strip grid-cols-2 @5xl:grid-cols-4">
        {totals.map(([label, value]) => (
          <StatCard key={label} label={label} value={mmk(value)} />
        ))}
      </div>
      <p className="type-secondary">
        {t('Delivered', 'ပို့ပြီး')} {mmk(h.gross)} − {t('Refunds on deliveries', 'ပို့ပြီး ပြန်အမ်းငွေ')}{' '}
        {mmk(h.deliveryRefunds)} · {t('Verified digital payments', 'စစ်ပြီး ဒစ်ဂျစ်တယ်ငွေ')}{' '}
        {mmk(h.digital)} · {t('COD collected', 'ကောက်ခံပြီး COD')} {mmk(h.cod)}
      </p>
      {h.unknown > 0 && (
        <p role="status">
          {t('Incomplete payment history', 'ငွေပေးမှတ်တမ်း မပြည့်စုံပါ')} · {h.unknown}
        </p>
      )}
      <h2 className="type-card font-semibold">
        {t('Order history', 'အော်ဒါမှတ်တမ်း')} · {h.count}
      </h2>
      {h.count > 0 ? (
        <DataTable
          rows={h.rows}
          label={t('Orders', 'အော်ဒါများ')}
          columns={[
            {
              label: t('Order', 'အော်ဒါ'),
              cell: (o) => (
                <Link
                  className="font-semibold text-[var(--color-suite-hover)] underline underline-offset-4 hover:text-text-primary"
                  to={'/businesses/' + shop + '/orders?order=' + o.id}
                >
                  {o.number}
                </Link>
              ),
            },
            {
              label: t('Original buyer', 'မူလဝယ်သူ'),
              cell: (o) => (
                <>
                  {o.name || '—'} {o.missing && t('(Incomplete)', '(မပြည့်စုံ)')}
                </>
              ),
            },
            { label: t('Date', 'ရက်စွဲ'), cell: (o) => date(o.createdAt) },
            { label: t('Status', 'အခြေအနေ'), cell: (o) => customerOrderStatus(t, o.status) },
            { label: t('Order total', 'စုစုပေါင်း'), numeric: true, cell: (o) => mmk(o.amount) },
            {
              label: t('Action', 'လုပ်ဆောင်ချက်'),
              cell: (o) => (
                <Button variant="outline" onClick={() => set(o)}>
                  {t('Reassign', 'ပြောင်းရန်')}
                </Button>
              ),
            },
          ]}
        />
      ) : (
        <p>{t('No orders yet', 'အော်ဒါမရှိသေးပါ')}</p>
      )}
      <Pagination
        page={page}
        pages={Math.ceil(h.count / 20)}
        onChange={setPage}
        previous={t('Previous', 'ရှေ့သို့')}
        next={t('Next', 'နောက်သို့')}
      />
      {!!c.audit.length && (
        <WorkspaceCard>
          <h3 className="font-semibold">{t('Recent corrections', 'နောက်ဆုံးပြင်ဆင်မှုများ')}</h3>
          {c.audit.map((a, i) => (
            <p className="border-t py-2" key={i}>
              {date(a.createdAt)} · {a.actor.user.displayName || a.actorId} ·{' '}
              {a.action === 'customer.merge'
                ? t('Merge', 'ပေါင်းရန်')
                : t('Reassignment', 'ပြောင်းရန်')}{' '}
              · {a.reason}
            </p>
          ))}
        </WorkspaceCard>
      )}
      {h.count || c.audit.length ? (
        <p className="type-secondary">
          {t(
            'Profiles with orders or corrections are kept for history.',
            'မှတ်တမ်းရှိသော ဖောက်သည်ကို ဖျက်မရပါ။',
          )}
        </p>
      ) : mode === 'delete' ? (
        <div className="flex flex-wrap gap-2">
          <Button disabled={remove.isPending} onClick={() => remove.mutate()}>
            {t('Confirm deletion', 'ဖျက်ရန် အတည်ပြုပါ')}
          </Button>
          <Button variant="outline" onClick={cancel}>
            {t('Cancel', 'မလုပ်တော့ပါ')}
          </Button>
          {remove.isError && (
            <p role="alert">{t('Could not delete. Reload the profile.', 'ဖျက်မရပါ။ ပြန်ဖွင့်ပါ။')}</p>
          )}
        </div>
      ) : (
        <Button variant="ghost" onClick={() => set('delete')}>
          {t('Delete customer', 'ဖောက်သည်ဖျက်ရန်')}
        </Button>
      )}
    </>
  )
}
