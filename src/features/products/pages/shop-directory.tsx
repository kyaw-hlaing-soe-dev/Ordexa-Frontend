import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '@/shared/components/common/page-header'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { InventoryPage } from './inventory-page'
import { listCustomers, downloadCustomerExport, deleteCustomer } from '../api/customers.api'
import { saveCustomer } from '../api/shop.api'

type CustomerField = 'name' | 'phone' | 'address'

type DirectoryProps = {
  businessId: string
  readOnly?: boolean
  kind: 'products' | 'customers'
  title: string
  menuButton: ReactNode
}

export function ShopDirectory(props: DirectoryProps) {
  return props.kind === 'products' ? <InventoryPage {...props} /> : <CustomerDirectory {...props} />
}

function CustomerDirectory({
  businessId: id,
  readOnly = false,
  kind,
  title,
  menuButton,
}: DirectoryProps) {
  const { t } = useTranslation('products')
  const my = useTranslation().i18n.language === 'my'
  const [open, setOpen] = useState<string>()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState('')
  const client = useQueryClient()
  const rows = useQuery({
    queryKey: ['businesses', id, kind, search, page],
    queryFn: () => listCustomers(id, search, page),
  })
  const save = useMutation({
    mutationFn: (values: FormData) => saveCustomer(id, values, open),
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
  const records = rows.data?.items ?? []
  const pageInfo = rows.data
  const editingCustomer = records.find((row) => row.id === open)
  const names: CustomerField[] = ['name', 'phone', 'address']
  const labels = my
    ? { name: 'အမည်', phone: 'ဖုန်း', address: 'လိပ်စာ' }
    : { name: 'Name', phone: 'Phone', address: 'Address' }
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
      <div className="mx-auto flex max-w-6xl flex-col gap-4 p-panel md:p-6">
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
            className="grid gap-4 rounded-ds-lg border bg-surface p-panel sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault()
              save.mutate(new FormData(event.currentTarget))
            }}
          >
            {open && (
              <strong className="sm:col-span-2">
                {records.find((row) => row.id === open)?.name}
              </strong>
            )}
            {names.map((name) => (
              <label key={name} className="flex min-w-0 flex-col gap-1">
                {labels[name]}
                <Input
                  name={name}
                  defaultValue={editingCustomer?.[name] ?? ''}
                  required={name === 'name'}
                />
              </label>
            ))}
            <div className="flex items-end gap-2">
              <Button disabled={save.isPending}>{t('save')}</Button>
              <Button type="button" variant="outline" onClick={() => setOpen(undefined)}>
                {t('cancel')}
              </Button>
            </div>
            {save.isError && <p role="alert">{t('invalid')}</p>}
          </form>
        )}
        {rows.isPending ? (
          <p>{t('loading')}</p>
        ) : rows.isError ? (
          <Button onClick={() => void rows.refetch()}>{t('retry')}</Button>
        ) : !records.length ? (
          <p>{my ? 'ဖောက်သည် မရှိသေးပါ' : 'No customers found'}</p>
        ) : (
          <ul className="divide-y rounded-ds-lg border bg-surface">
            {records.map((record) => (
              <li key={record.id} className="flex flex-wrap items-center gap-4 p-panel">
                <strong className="mr-auto">{record.name}</strong>
                <span>{record.phone ?? ''}</span>
                <span>{record.address ?? ''}</span>
                <Button
                  variant="outline"
                  onClick={() => {
                    save.reset()
                    setOpen(record.id)
                  }}
                >
                  {my ? 'ပြင်ဆင်ရန်' : 'Edit'}
                </Button>
                <Button
                  variant="ghost"
                  disabled={remove.isPending}
                  onClick={() => {
                    if (window.confirm(my ? 'ဖောက်သည်ကို ဖျက်ရန် သေချာပါသလား။' : 'Delete this customer?'))
                      remove.mutate(record.id)
                  }}
                >
                  {my ? 'ဖျက်ရန်' : 'Delete'}
                </Button>
              </li>
            ))}
            {kind === 'customers' && pageInfo && (
              <li className="flex items-center justify-end gap-3">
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
              </li>
            )}
          </ul>
        )}
      </div>
    </>
  )
}
