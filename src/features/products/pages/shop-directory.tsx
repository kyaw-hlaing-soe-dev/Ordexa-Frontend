import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '@/shared/components/common/page-header'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { directory, downloadCustomerExport, persist, deleteCustomer } from '../api/shop.api'
const fields = {
  name: ['Name', 'အမည်'],
  sku: ['SKU', 'SKU'],
  label: ['Variant', 'အမျိုးအစား'],
  price: ['Price (MMK)', 'စျေးနှုန်း (ကျပ်)'],
  stock: ['Opening stock', 'စတင်လက်ကျန်'],
  reorder: ['Low stock alert', 'လက်ကျန်သတိပေးရန်'],
  phone: ['Phone', 'ဖုန်း'],
  address: ['Address', 'လိပ်စာ'],
  reason: ['Reason', 'အကြောင်းရင်း'],
  delta: ['Units (+/−)', 'အရေအတွက် (+/−)'],
  warehouseId: ['Warehouse', 'ဂိုဒေါင်'],
}
export function ShopDirectory({
  businessId: id,
  readOnly = false,
  kind,
  title,
  menuButton,
}: {
  businessId: string
  readOnly?: boolean
  kind: 'products' | 'customers'
  title: string
  menuButton: ReactNode
}) {
  const my = useTranslation().i18n.language === 'my'
  const [open, setOpen] = useState<string>()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState('')
  const client = useQueryClient()
  const rows = useQuery({
    queryKey: ['businesses', id, kind, search, page],
    queryFn: () => directory(id, kind, search, page),
  })
  const save = useMutation({
    mutationFn: (values: FormData) => persist(id, kind, values, open),
    onSuccess: async () => {
      setOpen(undefined)
      await client.invalidateQueries({ queryKey: ['businesses', id] })
    },
  })
  const remove = useMutation({
    mutationFn: (customerId: string) => deleteCustomer(id, customerId),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['businesses', id] })
    },
  })
  const records = Array.isArray(rows.data) ? rows.data : (rows.data?.items ?? [])
  const pageInfo = !Array.isArray(rows.data) ? rows.data : undefined
  const names: (keyof typeof fields)[] = open
    ? kind === 'products'
      ? ['delta', 'reason', 'warehouseId']
      : ['name', 'phone', 'address']
    : kind === 'products'
      ? ['name', 'sku', 'label', 'price', 'stock', 'reorder']
      : ['name', 'phone', 'address']
  const editingCustomer =
    kind === 'customers' && open
      ? records.find((row) => row.id === open && !('sku' in row))
      : undefined
  const editingProduct =
    kind === 'products' && open ? records.find((row) => row.id === open && 'sku' in row) : undefined
  const productWarehouses =
    editingProduct && 'warehouses' in editingProduct ? editingProduct.warehouses : []
  return (
    <>
      <PageHeader
        title={title}
        menuButton={menuButton}
        actions={
          !readOnly && (
            <div className="flex flex-wrap gap-2">
              {kind === 'customers' && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setNotice('')
                    void downloadCustomerExport(id).catch(() =>
                      setNotice(my ? 'ဖိုင်ထုတ်မရပါ။' : 'Could not export customers.'),
                    )
                  }}
                >
                  {my ? 'CSV ထုတ်ရန်' : 'Export CSV'}
                </Button>
              )}
              <Button
                onClick={() => {
                  save.reset()
                  setOpen('')
                }}
              >
                {my ? 'အသစ်ထည့်မယ်' : 'Add new'}
              </Button>
            </div>
          )
        }
      />
      <div className="mx-auto max-w-6xl space-y-4 p-panel md:p-6">
        {kind === 'customers' && (
          <Input
            aria-label={my ? 'ဖောက်သည်ရှာရန်' : 'Search customers'}
            placeholder={my ? 'အမည်၊ ဖုန်း သို့မဟုတ် လိပ်စာ' : 'Name, phone or address'}
            value={search}
            onChange={(event) => {
              setSearch(event.currentTarget.value)
              setPage(1)
            }}
          />
        )}
        {notice && <p role="status">{notice}</p>}
        {!readOnly && open !== undefined && (
          <form
            key={open}
            className="grid gap-4 rounded-ds-lg border bg-surface p-panel sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault()
              save.mutate(new FormData(e.currentTarget))
            }}
          >
            {open && (
              <strong className="sm:col-span-2">
                {records.find((row) => row.id === open)?.name}
              </strong>
            )}
            {names.map((k) => (
              <label key={k}>
                {fields[k][my ? 1 : 0]}
                {k === 'warehouseId' ? (
                  <select
                    className="min-h-10 rounded-ds-md border border-border-card bg-surface px-3"
                    name={k}
                    defaultValue={
                      productWarehouses.find((warehouse) => warehouse.isDefault)?.id ??
                      productWarehouses[0]?.id
                    }
                    required
                  >
                    {productWarehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>
                        {warehouse.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    name={k}
                    type={['price', 'stock', 'reorder', 'delta'].includes(k) ? 'number' : 'text'}
                    min={k === 'delta' ? undefined : 0}
                    defaultValue={k === 'reorder' ? 5 : undefined}
                    required={!['label', 'address', 'phone'].includes(k)}
                    {...(editingCustomer && k in editingCustomer
                      ? { defaultValue: editingCustomer[k as keyof typeof editingCustomer] ?? '' }
                      : {})}
                  />
                )}
              </label>
            ))}
            <div className="flex items-end gap-2">
              <Button disabled={save.isPending}>{my ? 'သိမ်းမယ်' : 'Save'}</Button>
              <Button type="button" variant="outline" onClick={() => setOpen(undefined)}>
                {my ? 'မလုပ်တော့ပါ' : 'Cancel'}
              </Button>
            </div>
            {save.isError && (
              <p role="alert">
                {my
                  ? 'အချက်အလက် စစ်ပြီး ပြန်ကြိုးစားပါ။'
                  : 'Could not save. Check the values and try again.'}
              </p>
            )}
          </form>
        )}
        {rows.isPending ? (
          '…'
        ) : rows.isError ? (
          <Button onClick={() => void rows.refetch()}>{my ? 'ပြန်ကြိုးစားမယ်' : 'Retry'}</Button>
        ) : !records.length ? (
          <p>{my ? 'စာရင်းမရှိသေးပါ။' : 'No records yet.'}</p>
        ) : (
          <>
            <ul className="divide-y rounded-ds-lg border bg-surface">
              {records.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-4 p-panel">
                  <strong className="mr-auto">{r.name}</strong>
                  {'sku' in r ? (
                    <>
                      <span>{r.sku}</span>
                      {r.category && <span>{r.category}</span>}
                      <MoneyDisplay amount={r.price} />
                      <span className={r.remaining <= r.reorder ? 'text-danger' : ''}>
                        {r.remaining} {my ? 'ခုကျန်' : 'left'}
                      </span>
                      {r.warehouses.length > 1 && (
                        <span>
                          {r.warehouses.length} {my ? 'ဂိုဒေါင်' : 'warehouses'}
                        </span>
                      )}
                      {!readOnly && (
                        <Button
                          variant="outline"
                          onClick={() => {
                            save.reset()
                            setOpen(r.id)
                          }}
                        >
                          {my ? 'လက်ကျန်ပြင်မယ်' : 'Adjust stock'}
                        </Button>
                      )}
                    </>
                  ) : (
                    <>
                      <span>{r.phone ?? ''}</span>
                      <span>{r.address ?? ''}</span>
                      <Button
                        variant="outline"
                        onClick={() => {
                          save.reset()
                          setOpen(r.id)
                        }}
                      >
                        {my ? 'ပြင်ဆင်ရန်' : 'Edit'}
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={remove.isPending}
                        onClick={() => {
                          const message = my
                            ? 'ဖောက်သည်ကို ဖျက်ရန် သေချာပါသလား။'
                            : 'Delete this customer?'
                          if (window.confirm(message)) remove.mutate(r.id)
                        }}
                      >
                        {my ? 'ဖျက်ရန်' : 'Delete'}
                      </Button>
                    </>
                  )}
                </li>
              ))}
            </ul>
            {kind === 'customers' && pageInfo && (
              <div className="flex items-center justify-end gap-3">
                <span>
                  {page} / {Math.max(1, Math.ceil(pageInfo.total / pageInfo.pageSize))}
                </span>
                <Button
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((value) => value - 1)}
                >
                  {my ? 'ယခင်' : 'Previous'}
                </Button>
                <Button
                  variant="outline"
                  disabled={page * pageInfo.pageSize >= pageInfo.total}
                  onClick={() => setPage((value) => value + 1)}
                >
                  {my ? 'နောက်' : 'Next'}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}
