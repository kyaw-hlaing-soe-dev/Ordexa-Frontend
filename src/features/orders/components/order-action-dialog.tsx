import { Trash2, Plus } from 'lucide-react'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { useTranslation } from 'react-i18next'
import { useForm, useFieldArray, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/shared/components/ui/dialog'
import { createManualOrderSchema, manualOrderItemSchema } from '../schemas/order.schema'
import type { Order, OrderProductOption } from '../types/order.types'

const schema = createManualOrderSchema
  .pick({
    customerName: true,
    phone: true,
    deliveryAddress: true,
    notes: true,
    discount: true,
    deliveryFee: true,
  })
  .extend({ items: z.array(manualOrderItemSchema.extend({ id: z.string().optional() })).min(1) })
type Details = z.infer<typeof schema>

interface Props {
  products: OrderProductOption[]
  order: Order
  mode: 'edit' | 'delete'
  onClose: () => void
  onSave: (change: Details | 'delete') => void
  pending: boolean
}

export function OrderActionDialog({ products, order, mode, onClose, onSave, pending }: Props) {
  const { t, i18n } = useTranslation('orders')
  const my = i18n.resolvedLanguage === 'my'
  const deleting = mode === 'delete'
  const { customerName, phone, deliveryAddress, notes } = order
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Details>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerName,
      phone,
      deliveryAddress,
      notes,
      items: order.items,
      discount: order.discount,
      deliveryFee: order.deliveryFee,
    },
  })
  const { fields: rows, append, remove, update } = useFieldArray({ control, name: 'items' })
  const items = useWatch({ control, name: 'items' })
  const discount = useWatch({ control, name: 'discount' })
  const deliveryFee = useWatch({ control, name: 'deliveryFee' })
  const total = Math.max(
    0,
    items.reduce((sum, item) => sum + (item.quantity || 0) * (item.unitPrice || 0), 0) -
      (discount || 0) +
      (deliveryFee || 0),
  )
  const fields = [
    [
      'customerName',
      t('table.customerName'),
      my ? 'အနည်းဆုံး ၂ လုံး ဖြည့်ပါ' : 'Enter at least 2 characters',
    ],
    ['phone', t('table.phone'), my ? '၇ လုံးမှ ၂၀ လုံးအထိ ဖြည့်ပါ' : 'Enter 7 to 20 characters'],
    [
      'deliveryAddress',
      t('details.address'),
      my ? 'အနည်းဆုံး ၅ လုံး ဖြည့်ပါ' : 'Enter at least 5 characters',
    ],
    ['notes', t('details.notes'), my ? 'အများဆုံး ၅၀၀ လုံး ဖြည့်ပါ' : 'Enter up to 500 characters'],
  ] as const
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        data-order-dialog=""
        closeLabel={t('actions.close')}
        className={deleting ? 'max-w-md' : 'w-[min(92vw,42rem)]'}
      >
        <DialogHeader>
          <DialogTitle>
            {deleting ? (my ? 'အော်ဒါဖျက်ရန်' : 'Delete order') : my ? 'အော်ဒါပြင်ရန်' : 'Edit order'} ·{' '}
            {order.orderNumber}
          </DialogTitle>
          <DialogDescription>
            {order.customerName}{' '}
            {deleting &&
              (my ? '၏ အော်ဒါကို ဖျက်မှာ သေချာပါသလား။' : '— Delete this order from the list?')}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={
            deleting
              ? (e) => {
                  e.preventDefault()
                  onSave('delete')
                }
              : handleSubmit((data) => onSave(data))
          }
        >
          {!deleting &&
            fields.map(([key, label, error]) => (
              <label key={key} className="block space-y-1 text-sm">
                {label}
                <Input {...register(key)} aria-invalid={!!errors[key]} />
                {errors[key] && (
                  <span role="alert" className="text-danger">
                    {error}
                  </span>
                )}
              </label>
            ))}
          {!deleting && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">{t('details.orderItems')}</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!products.length}
                  onClick={() => {
                    const product = products[0]
                    append({
                      productId: product.id,
                      productName: product.name,
                      unitPrice: product.unitPrice,
                      quantity: 1,
                    })
                  }}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  {t('create.addItem')}
                </Button>
              </div>
              {rows.map((row, index) => (
                <div
                  key={row.id}
                  className="grid grid-cols-[1fr_1fr_auto] items-end gap-2 text-sm sm:grid-cols-[minmax(0,1fr)_5rem_7rem_auto]"
                >
                  <label className="col-span-3 min-w-0 sm:col-span-1">
                    {t('details.product')}
                    <select
                      className="field-control"
                      value={row.productId}
                      onChange={(event) => {
                        const product = products.find((p) => p.id === event.target.value)
                        if (product)
                          update(index, {
                            ...items[index],
                            productId: product.id,
                            productName: product.name,
                            unitPrice: product.unitPrice,
                          })
                      }}
                    >
                      {!products.some((p) => p.id === row.productId) && (
                        <option value={row.productId}>{row.productName}</option>
                      )}
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t('details.qty')}
                    <Input
                      type="number"
                      required
                      min={1}
                      {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                    />
                  </label>
                  <label>
                    {t('details.unitPrice')}
                    <Input
                      type="number"
                      required
                      min={0}
                      {...register(`items.${index}.unitPrice`, { valueAsNumber: true })}
                    />
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={rows.length === 1}
                    aria-label={t('create.removeItem')}
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              ))}
              <div className="grid grid-cols-2 gap-2 text-sm">
                <label>
                  {t('details.discount')} (MMK)
                  <Input
                    type="number"
                    required
                    min={0}
                    {...register('discount', { valueAsNumber: true })}
                  />
                </label>
                <label>
                  {t('details.deliveryFee')} (MMK)
                  <Input
                    type="number"
                    required
                    min={0}
                    {...register('deliveryFee', { valueAsNumber: true })}
                  />
                </label>
              </div>
              <div className="flex justify-between text-sm font-medium">
                {t('table.totalAmount')}
                <MoneyDisplay amount={total} />
              </div>
            </>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t('actions.cancel')}
            </Button>
            <Button type="submit" disabled={pending} variant={deleting ? 'destructive' : 'default'}>
              {deleting ? (my ? 'ဖျက်ရန်' : 'Delete') : my ? 'သိမ်းရန်' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
