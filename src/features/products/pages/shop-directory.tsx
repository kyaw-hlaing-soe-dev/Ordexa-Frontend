import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '@/shared/components/common/page-header'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Badge } from '@/shared/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog'
import type { CustomerRow, ProductRow } from '../api/shop.api'
import { directory, downloadCustomerExport, persist, deleteCustomer } from '../api/shop.api'

type ProductField = 'name' | 'category' | 'color' | 'size'
type CustomerField = 'name' | 'phone' | 'address'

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
  const { t } = useTranslation('products')
  const my = useTranslation().i18n.language === 'my'
  const [open, setOpen] = useState<string>()
  const [productAction, setProductAction] = useState<'stock' | 'edit'>('edit')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState('')
  const client = useQueryClient()
  const rows = useQuery({
    queryKey: ['businesses', id, kind, search, page],
    queryFn: () => directory(id, kind, search, page),
  })
  const save = useMutation({
    mutationFn: (values: FormData) => persist(id, kind, values, open, productAction),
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
  const editingProduct =
    kind === 'products' && open
      ? (records.find((row) => row.id === open && 'sku' in row) as ProductRow | undefined)
      : undefined
  const editingCustomer =
    kind === 'customers' && open
      ? (records.find((row) => row.id === open && !('sku' in row)) as CustomerRow | undefined)
      : undefined
  const productWarehouses = editingProduct?.warehouses ?? []
  const productFields: ProductField[] = ['name', 'category', 'color', 'size']
  const customerFields: CustomerField[] = ['name', 'phone', 'address']
  const names =
    kind === 'products'
      ? open && productAction === 'stock'
        ? (['delta', 'reason', 'warehouseId'] as const)
        : productFields
      : customerFields

  function fieldLabel(name: string) {
    if (kind === 'products') return t(name)
    return name[0].toUpperCase() + name.slice(1)
  }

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
            )}
            <Button
              onClick={() => {
                save.reset()
                setProductAction('edit')
                setOpen('')
              }}
            >
              {kind === 'products' ? t('addProduct') : my ? 'အသစ်ထည့်မယ်' : 'Add new'}
            </Button>
          </div>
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
            key={`${open}-${productAction}`}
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
                {fieldLabel(name)}
                {name === 'warehouseId' ? (
                  <select
                    className="field-control"
                    name={name}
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
                    name={name}
                    type={name === 'delta' ? 'number' : 'text'}
                    min={name === 'delta' ? undefined : 0}
                    defaultValue={
                      editingProduct && name in editingProduct
                        ? String(editingProduct[name as keyof ProductRow] ?? '')
                        : editingCustomer && name in editingCustomer
                          ? String(editingCustomer[name as keyof CustomerRow] ?? '')
                          : undefined
                    }
                    required={!['color', 'size', 'phone', 'address'].includes(name)}
                  />
                )}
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
          <p>{t('empty')}</p>
        ) : (
          <ul className="divide-y rounded-ds-lg border bg-surface">
            {records.map((record) => (
              <li key={record.id} className="flex flex-wrap items-center gap-4 p-panel">
                <strong className="mr-auto">{record.name}</strong>
                {'sku' in record ? (
                  <>
                    <span className="type-secondary">{record.category ?? ''}</span>
                    <Badge
                      variant={
                        record.remaining === 0
                          ? 'danger'
                          : record.remaining <= record.reorder
                            ? 'warning'
                            : 'success'
                      }
                    >
                      {record.remaining === 0
                        ? t('out')
                        : record.remaining <= record.reorder
                          ? t('low')
                          : t('healthy')}
                    </Badge>
                    <span className="tabular-nums">
                      {t('inStock')}: {record.remaining}
                    </span>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          {t('details')}
                        </Button>
                      </DialogTrigger>
                      <DialogContent closeLabel={t('close')}>
                        <DialogTitle>{record.name}</DialogTitle>
                        <DialogDescription>{record.category ?? ''}</DialogDescription>
                        <p>
                          {t('variant')}:{' '}
                          {[record.color, record.size].filter(Boolean).join(' · ') || t('none')}
                        </p>
                        <p>
                          {t('inStock')}: {record.remaining}
                        </p>
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        save.reset()
                        setProductAction('edit')
                        setOpen(record.id)
                      }}
                    >
                      {t('editProduct')}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        save.reset()
                        setProductAction('stock')
                        setOpen(record.id)
                      }}
                    >
                      {t('recordStock')}
                    </Button>
                  </>
                ) : (
                  <>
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
                        if (
                          window.confirm(
                            my ? 'ဖောက်သည်ကို ဖျက်ရန် သေချာပါသလား။' : 'Delete this customer?',
                          )
                        )
                          remove.mutate(record.id)
                      }}
                    >
                      {my ? 'ဖျက်ရန်' : 'Delete'}
                    </Button>
                  </>
                )}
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
