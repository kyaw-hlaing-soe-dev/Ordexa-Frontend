import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { ChevronDown, Send } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Badge } from '@/shared/components/ui/badge'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { cn } from '@/shared/lib/utils'
import { formatMmk } from '@/shared/lib/currency'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { telegramApi, type TelegramDraft } from '../api/telegram'
import type { Product, Receipt } from '../api/manual'
import { statusLabel } from '../utils/manual-status'
import { readTelegram } from '../utils/telegram'
import type { Translate } from '../types/translate'

export function TelegramInbox({
  shop,
  t,
  review,
  orders,
  products,
  viewOrder,
  ordersLoading = false,
  ordersError = false,
}: {
  shop: string
  ordersLoading?: boolean
  ordersError?: boolean
  orders: Receipt[]
  products: Product[]
  viewOrder: (id: string) => void
  t: Translate
  review: (draft: TelegramDraft) => void
}) {
  const api = telegramApi(shop)
  const [expanded, setOpen] = useState<boolean>()
  const [pending, setPending] = useState('')
  const inbox = useQuery({
    queryKey: ['businesses', shop, 'telegram'],
    queryFn: api.inbox,
    refetchInterval: expanded === false ? 30000 : 5000,
    retry: false,
  })
  const pair = useMutation({ mutationFn: api.pair })
  const remove = useMutation({
    mutationFn: async (id: string) => {
      if (id === 'disconnect') await api.disconnect()
      else await api.discard(id)
    },
    onSuccess: () => {
      setPending('')
      pair.reset()
      void inbox.refetch()
    },
  })
  const data = inbox.data
  const recorded = orders.filter((order) => order.source === 'Telegram Bot')
  const draftCount = data?.drafts.length ?? 0
  const open = expanded ?? (draftCount > 0 || inbox.isError)

  return (
    <div className="rounded-ds-lg border border-border-card bg-surface shadow-panel">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface-shell"
      >
        <span className="flex items-center gap-2.5 text-sm font-semibold text-text-primary">
          <span className="inline-flex size-7 items-center justify-center rounded-ds-sm bg-brand-soft text-[var(--color-suite)]">
            <Send size={14} aria-hidden />
          </span>
          <span>{t('Telegram Inbox', 'Telegram စာဝင်ပုံး')}</span>
          <Badge variant={draftCount > 0 ? 'suite' : 'neutral'}>
            {draftCount
              ? draftCount + ' ' + t('to review', 'စစ်ရန်')
              : recorded.length + ' ' + t('orders', 'အော်ဒါများ')}
          </Badge>
        </span>
        <ChevronDown
          size={16}
          aria-hidden
          className={cn(
            'text-text-secondary transition-transform duration-150',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <div className="space-y-3 border-t border-border-card p-4">
          {(inbox.isPending || ordersLoading) && (
            <LoadingState label={t('Loading Telegram orders…', 'Telegram အော်ဒါများ ဖွင့်နေသည်…')} />
          )}
          {inbox.isError && (
            <ToastBanner
              kind="error"
              message={t('Telegram drafts unavailable.', 'Telegram မူကြမ်းများ မရရှိပါ။')}
            />
          )}
          {ordersError && (
            <ToastBanner
              kind="error"
              message={t(
                'Orders unavailable. Refresh shop data to retry.',
                'အော်ဒါများ မရရှိပါ။ ဆိုင်အချက်အလက် ပြန်ဖွင့်ပါ။',
              )}
            />
          )}
          {inbox.isError && (
            <Button type="button" variant="outline" size="sm" onClick={() => void inbox.refetch()}>
              {t('Retry', 'ပြန်စမ်းပါ')}
            </Button>
          )}
          <details
            open={draftCount > 0}
            className="space-y-3 rounded-ds-md border border-border-card p-3"
          >
            <summary className="cursor-pointer text-sm font-medium">
              {t('Drafts & pairing', 'မူကြမ်းများနှင့် ချိတ်ဆက်မှု')} ({draftCount})
            </summary>
            {data?.paired ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-ds-md border border-border-card bg-surface-shell px-3.5 py-2.5">
                <p className="text-sm text-text-body">
                  {t(
                    'Start order → Forward messages and photos → Done',
                    'Start order နှိပ်ပြီး စာနှင့်ပုံများ ပို့ပါ။ ပြီးလျှင် Done နှိပ်ပါ။',
                  )}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPending('disconnect')}
                >
                  {t('Disconnect', 'အဆက်ဖြတ်ရန်')}
                </Button>
              </div>
            ) : (
              data?.enabled && (
                <div className="space-y-2.5">
                  <Button
                    type="button"
                    size="sm"
                    disabled={pair.isPending}
                    onClick={() => pair.mutate()}
                  >
                    {t('Get pairing code', 'ချိတ်ဆက်ကုဒ် ရယူရန်')}
                  </Button>
                  {pair.data && (
                    <p className="rounded-ds-md border border-[var(--color-suite)]/25 bg-[var(--color-suite-soft)] px-3 py-2 text-sm text-text-body">
                      {t(
                        'Send this privately to your bot within 5 minutes.',
                        '၅ မိနစ်အတွင်း မိမိ Bot သို့ သီးသန့်ပို့ပါ။',
                      )}{' '}
                      <code className="font-mono font-semibold text-text-primary select-all">
                        /pair {pair.data.code}
                      </code>
                    </p>
                  )}
                </div>
              )
            )}

            {data?.drafts.map((d) => {
              const parsed = readTelegram(d.messages, products)
              return (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center gap-3 rounded-ds-md border border-border-card bg-surface p-3"
                >
                  <div className="min-w-0 flex-1">
                    <strong className="text-sm font-semibold text-text-primary">
                      #{d.id.slice(0, 8)}
                    </strong>
                    <Badge variant="warning">{t('Review draft', 'မူကြမ်း')}</Badge>
                    <p className="text-sm break-words">
                      {parsed.name || t('Customer missing', 'ဝယ်သူအမည် မရှိပါ')} ·{' '}
                      {parsed.phone || t('Phone missing', 'ဖုန်း မရှိပါ')}
                    </p>
                    <ul className="text-sm">
                      {products
                        .filter((p) => parsed.cart[p.id])
                        .map((p) => (
                          <li key={p.id}>
                            {p.name} × {parsed.cart[p.id]}
                          </li>
                        ))}
                    </ul>
                    <p className="text-xs text-text-secondary">
                      {t(
                        'Review suggested details before submitting.',
                        'မတင်မီ အကြံပြုအချက်အလက်များကို စစ်ဆေးပါ။',
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        review(d)
                        setOpen(false)
                      }}
                    >
                      {t('Review', 'စစ်ဆေးရန်')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPending(d.id)}
                    >
                      {t('Discard', 'ဖျက်ရန်')}
                    </Button>
                  </div>
                </div>
              )
            })}

            {pending && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-ds-md border border-warning/25 bg-[var(--color-warning-soft)] p-3 text-sm">
                <p className="font-medium text-warning">
                  {pending === 'disconnect'
                    ? t(
                        'Disconnect and clear unfinished messages?',
                        'ချိတ်ဆက်မှုဖြုတ်ပြီး မပြီးသေးသောစာများ ရှင်းမလား။',
                      )
                    : t('Discard draft', 'မူကြမ်းဖျက်ရန်') + ' #' + pending.slice(0, 8) + '?'}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(pending)}
                  >
                    {t('Confirm', 'အတည်ပြုရန်')}
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => setPending('')}>
                    {t('Cancel', 'ပယ်ဖျက်ရန်')}
                  </Button>
                </div>
              </div>
            )}
          </details>{' '}
          <div
            className="grid max-h-64 gap-3 overflow-auto sm:grid-cols-2 xl:grid-cols-3"
            aria-label={t('Telegram orders', 'Telegram အော်ဒါများ')}
          >
            {recorded.map((order) => (
              <div key={order.id} className="space-y-2 rounded-ds-md border border-border-card p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong>#{order.orderNumber}</strong>
                  <Badge
                    variant={
                      order.orderStatus === 'Confirmed'
                        ? 'info'
                        : order.orderStatus === 'Pending'
                          ? 'warning'
                          : 'neutral'
                    }
                  >
                    {statusLabel(t, order.orderStatus)}
                  </Badge>
                </div>
                <p className="text-sm break-words">
                  {order.customerName} · {order.phone}
                </p>
                <ul className="text-sm">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.productName} × {item.quantity}
                    </li>
                  ))}
                </ul>
                <p className="text-sm font-semibold tabular-nums">
                  {t('Total', 'စုစုပေါင်း')} · {formatMmk(order.totalAmount)}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => viewOrder(order.id)}
                >
                  {t('View order', 'အော်ဒါကြည့်ရန်')}
                </Button>
              </div>
            ))}
            {!recorded.length && !ordersLoading && !ordersError && (
              <p className="text-sm text-text-secondary">
                {t('No recorded Telegram orders yet.', 'Telegram အော်ဒါ မရှိသေးပါ။')}
              </p>
            )}
          </div>
          {(pair.isError || remove.isError) && (
            <ToastBanner
              kind="error"
              message={t('Action failed. Try again.', 'မအောင်မြင်ပါ။ ပြန်စမ်းပါ။')}
            />
          )}
        </div>
      )}
    </div>
  )
}
