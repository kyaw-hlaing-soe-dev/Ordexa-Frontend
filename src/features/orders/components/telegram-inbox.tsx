import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Send } from 'lucide-react'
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
  return (
    <div className="mb-4">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="flex items-center gap-2 text-brand">
          <Send size={16} />
          Telegram · {data?.drafts.length ?? 0} {t('drafts', 'မူကြမ်း')} {open ? '−' : '+'}
        </span>
      </button>
      {open && (
        <section className="mt-2 space-y-3 rounded-xl border border-border-card bg-white p-4">
          {inbox.isError && (
            <button onClick={() => void inbox.refetch()}>{t('Retry', 'ပြန်စမ်းပါ')}</button>
          )}
          {data?.paired ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p>{t('Forward messages to your bot and tap Done.', 'Bot သို့ စာပို့ပြီး Done နှိပ်ပါ။')}</p>
              <button onClick={() => setPending('disconnect')}>
                {t('Disconnect', 'အဆက်ဖြတ်ရန်')}
              </button>
            </div>
          ) : (
            data?.enabled && (
              <>
                <button disabled={pair.isPending} onClick={() => pair.mutate()}>
                  {t('Get pairing code', 'ချိတ်ဆက်ကုဒ် ရယူရန်')}
                </button>
                {pair.data && (
                  <p className="break-words">
                    {t(
                      'Send this privately to your bot within 5 minutes.',
                      '၅ မိနစ်အတွင်း မိမိ Bot သို့ သီးသန့်ပို့ပါ။',
                    )}{' '}
                    <code className="select-all">/pair {pair.data.code}</code>
                  </p>
                )}
              </>
            )
          )}
          {data?.drafts.map((d) => (
            <div key={d.id} className="flex flex-wrap items-center gap-2 border-t pt-2">
              <div className="min-w-0 flex-1">
                <strong>#{d.id.slice(0, 8)}</strong>
                <p className="truncate">{d.messages[0]}</p>
              </div>
              <button
                className="primary"
                onClick={() => {
                  review(d)
                  setOpen(false)
                }}
              >
                {t('Review', 'စစ်ဆေးရန်')}
              </button>
              <button onClick={() => setPending(d.id)}>{t('Discard', 'ဖျက်ရန်')}</button>
            </div>
          ))}
          {pending && (
            <div className="flex flex-wrap items-center gap-2">
              <p>
                {pending === 'disconnect'
                  ? t(
                      'Disconnect and clear unfinished messages?',
                      'ချိတ်ဆက်မှုဖြုတ်ပြီး မပြီးသေးသောစာများ ရှင်းမလား။',
                    )
                  : t('Discard draft', 'မူကြမ်းဖျက်ရန်') + ' #' + pending.slice(0, 8) + '?'}
              </p>
              <button disabled={remove.isPending} onClick={() => remove.mutate(pending)}>
                {t('Confirm', 'အတည်ပြုရန်')}
              </button>
              <button onClick={() => setPending('')}>{t('Cancel', 'ပယ်ဖျက်ရန်')}</button>
            </div>
          )}
          {(pair.isError || remove.isError) && (
            <p role="alert">{t('Action failed. Try again.', 'မအောင်မြင်ပါ။ ပြန်စမ်းပါ။')}</p>
          )}
        </section>
      )}
    </div>
  )
}
