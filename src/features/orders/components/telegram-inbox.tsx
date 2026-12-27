import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { ChevronDown, Send } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Badge } from '@/shared/components/ui/badge'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { cn } from '@/shared/lib/utils'
import { telegramApi, type TelegramDraft } from '../api/telegram'
import type { Translate } from './manual-entry'

export function TelegramInbox({
  shop,
  t,
  review,
}: {
  shop: string
  t: Translate
  review: (draft: TelegramDraft) => void
}) {
  const api = telegramApi(shop)
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState('')
  const inbox = useQuery({
    queryKey: ['businesses', shop, 'telegram'],
    queryFn: api.inbox,
    refetchInterval: open ? 5000 : 30000,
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
  if (!data?.enabled && !data?.drafts.length && !data?.paired && !inbox.isError) return null
  const draftCount = data?.drafts.length ?? 0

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
          <span>Telegram Inbox</span>
          <Badge variant={draftCount > 0 ? 'suite' : 'neutral'}>
            {draftCount} {t('drafts', 'မူကြမ်း')}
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
          {inbox.isError && (
            <Button type="button" variant="outline" size="sm" onClick={() => void inbox.refetch()}>
              {t('Retry', 'ပြန်စမ်းပါ')}
            </Button>
          )}
          {data?.paired ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-ds-md border border-border-card bg-surface-shell px-3.5 py-2.5">
              <p className="text-sm text-text-body">
                {t('Forward messages to your bot and tap Done.', 'Bot သို့ စာပို့ပြီး Done နှိပ်ပါ။')}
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

          {data?.drafts.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center gap-3 rounded-ds-md border border-border-card bg-surface p-3"
            >
              <div className="min-w-0 flex-1">
                <strong className="text-sm font-semibold text-text-primary">
                  #{d.id.slice(0, 8)}
                </strong>
                <p className="truncate text-xs text-text-secondary">{d.messages[0]}</p>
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
          ))}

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
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPending('')}
                >
                  {t('Cancel', 'ပယ်ဖျက်ရန်')}
                </Button>
              </div>
            </div>
          )}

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
