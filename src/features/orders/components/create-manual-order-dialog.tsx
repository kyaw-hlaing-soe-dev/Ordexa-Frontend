import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2 } from 'lucide-react'
import { MoneyDisplay } from '@/shared/components/common/money-display'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import {
  createManualOrderSchema,
  type CreateManualOrderFormValues,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
} from '../schemas/order.schema'
import type {
  CreateManualOrderPayload,
  OrderProductOption,
  PaymentMethod,
  PaymentStatus,
} from '../types/order.types'

interface CreateManualOrderDialogProps {
  live?: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  products: OrderProductOption[]
  onSubmitOrder: (payload: CreateManualOrderPayload) => Promise<void>
  isSubmitting?: boolean
}

export function CreateManualOrderDialog({
  open,
  onOpenChange,
  products,
  onSubmitOrder,
  isSubmitting = false,
  live = false,
}: CreateManualOrderDialogProps) {
  const { t } = useTranslation('orders')
  const defaultProduct = products[0]

  const form = useForm<CreateManualOrderFormValues>({
    resolver: zodResolver(createManualOrderSchema),
    defaultValues: {
      customerName: '',
      phone: '',
      deliveryAddress: '',
      items: defaultProduct
        ? [
            {
              productId: defaultProduct.id,
              productName: defaultProduct.name,
              quantity: 1,
              unitPrice: defaultProduct.unitPrice,
            },
          ]
        : [{ productId: '', productName: '', quantity: 1, unitPrice: 0 }],
      discount: 0,
      deliveryFee: 2500,
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'COD',
      notes: '',
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  })

  const watchedItems = useWatch({ control: form.control, name: 'items' })
  const watchedDiscount = useWatch({ control: form.control, name: 'discount' }) || 0
  const watchedDeliveryFee = useWatch({ control: form.control, name: 'deliveryFee' }) || 0
  const watchedPaymentMethod = useWatch({ control: form.control, name: 'paymentMethod' })
  const watchedPaymentStatus = useWatch({ control: form.control, name: 'paymentStatus' })

  const subtotal = watchedItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0,
  )
  const totalAmount = Math.max(0, subtotal - watchedDiscount + watchedDeliveryFee)

  const handleProductChange = (index: number, productId: string) => {
    const selected = products.find((p) => p.id === productId)
    if (!selected) return
    form.setValue(`items.${index}.productId`, selected.id, { shouldValidate: true })
    form.setValue(`items.${index}.productName`, selected.name, { shouldValidate: true })
    form.setValue(`items.${index}.unitPrice`, selected.unitPrice, { shouldValidate: true })
  }

  const handleFormSubmit = form.handleSubmit(async (values) => {
    await onSubmitOrder({
      customerName: values.customerName,
      phone: values.phone,
      deliveryAddress: values.deliveryAddress,
      items: values.items,
      discount: values.discount,
      deliveryFee: values.deliveryFee,
      paymentMethod: values.paymentMethod,
      paymentStatus: values.paymentStatus,
      notes: values.notes,
    })
    form.reset()
    onOpenChange(false)
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-order-dialog=""
        closeLabel={t('actions.close')}
        className="max-h-[90vh] max-w-2xl overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>{t('create.title')}</DialogTitle>
          <DialogDescription>{t('create.description')}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-4 text-[13px]">
          {/* Customer Information */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-xs font-medium text-[var(--color-label)]">
                {t('table.customerName')} *
              </span>
              <Input
                {...form.register('customerName')}
                placeholder={t('create.customerNamePlaceholder')}
              />
              {form.formState.errors.customerName ? (
                <p className="text-xs text-[var(--color-danger)]">
                  {form.formState.errors.customerName.message}
                </p>
              ) : null}
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-[var(--color-label)]">
                {t('table.phone')} *
              </span>
              <Input {...form.register('phone')} placeholder="09xxxxxxxxx" />
              {form.formState.errors.phone ? (
                <p className="text-xs text-[var(--color-danger)]">
                  {form.formState.errors.phone.message}
                </p>
              ) : null}
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-[var(--color-label)]">
              {t('details.address')} *
            </span>
            <Input
              {...form.register('deliveryAddress')}
              placeholder={t('create.addressPlaceholder')}
            />
            {form.formState.errors.deliveryAddress ? (
              <p className="text-xs text-[var(--color-danger)]">
                {form.formState.errors.deliveryAddress.message}
              </p>
            ) : null}
          </label>

          {/* Order Items */}
          <div className="space-y-2 rounded-ds-base border border-[var(--color-border-card)] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--color-label)]">
                {t('details.orderItems')}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  const p = products[0]
                  append({
                    productId: p?.id ?? '',
                    productName: p?.name ?? '',
                    quantity: 1,
                    unitPrice: p?.unitPrice ?? 0,
                  })
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {t('create.addItem')}
              </Button>
            </div>

            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_84px_112px_auto] sm:items-end"
              >
                <div className="space-y-1">
                  <span className="text-xs text-[var(--color-muted-text)]">
                    {t('details.product')}
                  </span>
                  <Select
                    value={watchedItems[index]?.productId ?? ''}
                    onValueChange={(val) => handleProductChange(index, val)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('create.selectProduct')} />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product) => (
                        <SelectItem key={product.id} value={product.id}>
                          {product.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <label className="space-y-1">
                  <span className="text-xs text-[var(--color-muted-text)]">{t('details.qty')}</span>
                  <Input
                    type="number"
                    min={1}
                    {...form.register(`items.${index}.quantity`, { valueAsNumber: true })}
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs text-[var(--color-muted-text)]">
                    {t('details.unitPrice')}
                  </span>
                  <Input
                    type="number"
                    min={0}
                    readOnly={live}
                    {...form.register(`items.${index}.unitPrice`, { valueAsNumber: true })}
                  />
                </label>

                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  disabled={fields.length <= 1}
                  onClick={() => remove(index)}
                  aria-label={t('create.removeItem')}
                >
                  <Trash2 className="h-4 w-4 text-[var(--color-danger)]" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>

          {/* Discount, Delivery Fee, Payment */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-xs font-medium text-[var(--color-label)]">
                {t('details.discount')} (MMK)
              </span>
              <Input
                type="number"
                min={0}
                {...form.register('discount', { valueAsNumber: true })}
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-[var(--color-label)]">
                {t('details.deliveryFee')} (MMK)
              </span>
              <Input
                type="number"
                min={0}
                {...form.register('deliveryFee', { valueAsNumber: true })}
              />
            </label>

            <div className="space-y-1">
              <span className="text-xs font-medium text-[var(--color-label)]">
                {t('details.paymentMethod')}
              </span>
              <Select
                value={watchedPaymentMethod}
                onValueChange={(val) => form.setValue('paymentMethod', val as PaymentMethod)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((method) => (
                    <SelectItem key={method} value={method}>
                      {method}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-medium text-[var(--color-label)]">
                {t('table.paymentStatus')}
              </span>
              <Select
                value={watchedPaymentStatus}
                onValueChange={(val) => form.setValue('paymentStatus', val as PaymentStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_STATUSES.filter((s) => !live || s !== 'Refunded').map((status) => (
                    <SelectItem key={status} value={status}>
                      {t(`paymentStatuses.${status}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-[var(--color-label)]">
              {t('details.notes')}
            </span>
            <Input {...form.register('notes')} placeholder={t('create.notesPlaceholder')} />
          </label>

          <div className="flex items-center justify-between rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface-subtle)] px-3 py-2.5">
            <span className="text-sm font-medium text-[var(--color-label)]">
              {t('table.totalAmount')}
            </span>
            <MoneyDisplay
              amount={totalAmount}
              className="text-base font-semibold text-[var(--color-text-body)]"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('actions.cancel')}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {t('create.submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
