import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import type { Order } from '../types/order.types'
import { ScreenshotVerificationBadge } from './order-status-badge'

interface PaymentScreenshotModalProps {
  saving: boolean
  onPhotoChange: (id: string, photo: Order['paymentScreenshot']) => void
  order: Order | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onVerifyPayment: (orderId: string) => void
  isVerifying?: boolean
}

export function PaymentScreenshotModal({
  order,
  saving,
  onPhotoChange,
  open,
  onOpenChange,
  onVerifyPayment,
  isVerifying = false,
}: PaymentScreenshotModalProps) {
  const { t, i18n } = useTranslation('orders')
  const screenshot = order?.paymentScreenshot

  const my = i18n.resolvedLanguage === 'my'
  const [failed, setFailed] = useState(false)
  const [reading, setReading] = useState(false)
  if (!order) return null
  const upload = (file: File) => {
    setFailed(false)
    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      !file.size ||
      file.size > 5 * 1024 * 1024
    ) {
      setFailed(true)
      return
    }
    const reader = new FileReader()
    setReading(true)
    reader.onloadend = () => {
      setReading(false)
      if (typeof reader.result !== 'string') {
        setFailed(true)
        return
      }
      onPhotoChange(order.id, {
        url: reader.result,
        fileName: file.name,
        uploadedAt: new Date().toISOString(),
        method: order.paymentMethod,
        verificationStatus: 'Pending',
      })
    }
    reader.readAsDataURL(file)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-order-dialog="" closeLabel={t('actions.close')} className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {t('screenshot.title')} — {order.orderNumber}
          </DialogTitle>
          <DialogDescription>
            {order.paymentMethod}
            {screenshot?.referenceNo ? ` · ${screenshot.referenceNo}` : ''}
          </DialogDescription>
        </DialogHeader>

        {screenshot ? (
          <>
            <div className="flex items-center justify-between rounded-ds-md border border-[var(--color-border-card)] bg-[var(--color-surface-subtle)] px-3 py-2 text-xs">
              <span className="text-[var(--color-label)]">{t('screenshot.statusLabel')}</span>
              <ScreenshotVerificationBadge status={screenshot.verificationStatus} />
            </div>

            <div className="overflow-hidden rounded-ds-base border border-[var(--color-border-card)] bg-[var(--color-surface-shell)] p-2">
              <img
                src={screenshot.url}
                alt={`${order.orderNumber} ${screenshot.method} payment screenshot`}
                className="mx-auto max-h-[60vh] w-auto rounded-ds-md object-contain"
              />
            </div>
          </>
        ) : (
          <label className="grid gap-2 text-sm">
            {my ? 'ဓာတ်ပုံတင်ရန်' : 'Upload photo'}
            <input
              type="file"
              disabled={reading || saving}
              accept="image/jpeg,image/png,image/webp"
              className="field-control"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) upload(file)
              }}
            />
            <span className="type-secondary">JPEG, PNG, WebP · ≤ 5 MB</span>
          </label>
        )}
        {failed && (
          <p role="alert">{my ? 'မှန်ကန်သော ဓာတ်ပုံကို ရွေးပါ' : 'Choose a valid photo up to 5 MB.'}</p>
        )}
        <DialogFooter>
          {screenshot && (
            <Button
              type="button"
              variant="destructive"
              disabled={saving || isVerifying}
              onClick={() => onPhotoChange(order.id, undefined)}
            >
              {my ? 'ဓာတ်ပုံဖျက်ရန်' : 'Delete photo'}
            </Button>
          )}
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('actions.close')}
          </Button>
          {screenshot && screenshot.verificationStatus !== 'Verified' ? (
            <Button
              type="button"
              disabled={isVerifying || saving}
              onClick={() => onVerifyPayment(order.id)}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {t('actions.verifyPayment')}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
