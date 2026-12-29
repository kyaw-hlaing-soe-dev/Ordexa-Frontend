import { useQuery } from '@tanstack/react-query'
import { Button } from '@/shared/components/ui/button'
import { telegramApi } from '../api/telegram'
import { manualApi } from '../api/manual'
import type { Translate } from '../types/translate'

type Photos = {
  shop: string
  t: Translate
  parent: string
  images?: { id: string }[]
  selection?: { ids: string[]; change: (ids: string[]) => void }
}
export function OrderPhotos(props: Photos) {
  if (!props.images?.length) return null
  const { selection, t } = props
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-medium">
        {selection
          ? t(
              'Select photos to keep with this order. Other photos will be discarded.',
              'သိမ်းမည့်ပုံများ ရွေးပါ။ မရွေးသောပုံများကို ဖျက်ပါမည်။',
            )
          : t('Order photos', 'အော်ဒါပုံများ')}
      </legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {props.images.map(({ id }, index) => (
          <Photo {...props} id={id} key={id} number={index + 1} />
        ))}
      </div>
    </fieldset>
  )
}
function Photo({
  shop,
  t,
  parent,
  id,
  number,
  selection,
}: Photos & { id: string; number: number }) {
  const draft = !!selection
  const query = useQuery({
    queryKey: ['businesses', shop, draft ? 'draft-photo' : 'order-photo', parent, id],
    queryFn: () =>
      draft ? telegramApi(shop).image(parent, id) : manualApi(shop).image(parent, id),
    gcTime: 0,
    staleTime: Infinity,
    retry: false,
  })
  if (query.isError)
    return (
      <Button type="button" variant="outline" onClick={() => void query.refetch()}>
        {t('Retry photo', 'ပုံပြန်ဖွင့်ပါ')} {number}
      </Button>
    )
  if (!query.data) return <span role="status">{t('Loading photo…', 'ပုံဖွင့်နေသည်…')}</span>
  const label = t('Photo', 'ပုံ') + ' ' + number
  const image = (
    <img
      className="h-44 w-full object-contain"
      alt={label}
      src={'data:image/jpeg;base64,' + query.data}
    />
  )
  if (!selection) return image
  return (
    <label className="cursor-pointer rounded-ds-md border bg-surface p-2 has-checked:border-suite">
      {image}
      <span className="flex min-h-10 items-center gap-2">
        <input
          type="checkbox"
          checked={selection.ids.includes(id)}
          className="size-4 accent-suite"
          onChange={(event) =>
            selection.change(
              event.target.checked
                ? [...selection.ids, id]
                : selection.ids.filter((item) => item !== id),
            )
          }
        />
        {t('Keep', 'သိမ်းမည်')} {number}
      </span>
    </label>
  )
}
