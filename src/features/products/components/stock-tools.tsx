import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ClipboardCheck, FileUp } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/shared/components/ui/dialog'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { isApiError } from '@/shared/api/api-error'
import type { Warehouse } from '../api/products.api'
import {
  stockWork,
  spreadsheet,
  type Choice,
  type Work,
  type CountDraft,
  type ImportDraft,
} from '../api/stock-work'
import { WarehouseSelect } from './catalog-fields'
import { optionLabel } from '../types/catalog'

const template =
  'group,name,sku,price,quantity,warehouse,Size,Color\r\nshirt,Shirt,SHIRT-M,12000,5,,M,Blue\r\nshirt,Shirt,SHIRT-L,12000,4,,L,Blue'
const footer =
  'sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t border-border-card bg-surface py-3'
type Props = { shop: string; locations: Warehouse[]; onSaved: () => void }
export function StockTools(props: Props) {
  const [mode, setMode] = useState<'import' | 'count'>()
  const { t } = useTranslation('products')
  return (
    <Dialog
      open={!!mode}
      onOpenChange={(open) => {
        if (!open) setMode(undefined)
      }}
    >
      <Button size="sm" variant="outline" onClick={() => setMode('import')}>
        <FileUp size={16} />
        {t('import')}
      </Button>
      <Button size="sm" variant="outline" onClick={() => setMode('count')}>
        <ClipboardCheck size={16} />
        {t('count')}
      </Button>
      {mode && (
        <WorkDialog
          {...props}
          mode={mode}
          onSaved={() => {
            setMode(undefined)
            props.onSaved()
          }}
        />
      )}
    </Dialog>
  )
}
function WorkDialog({ shop, locations, onSaved, mode }: Props & { mode: 'import' | 'count' }) {
  const { t } = useTranslation('products')
  const client = useQueryClient()
  const [batch, setBatch] = useState<ImportDraft>()
  const [choices, setChoices] = useState<Choice[]>([])
  const [draft, setDraft] = useState<CountDraft>()
  const [review, setReview] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [notice, setNotice] = useState('')
  const [key, setKey] = useState(() => crypto.randomUUID())
  const request = useMutation({
    mutationFn: async (body: Work | File) =>
      stockWork(shop, body instanceof File ? await spreadsheet(body) : body, key),
    onMutate: () => setNotice(''),
    onSuccess: async (data) => {
      setKey(crypto.randomUUID())
      if ('done' in data) {
        await client.invalidateQueries({ queryKey: ['businesses', shop] })
        onSaved()
        return
      }
      if ('errors' in data) {
        setNotice(t('badRows') + ' ' + data.errors.join(', '))
        return
      }
      if ('version' in data) {
        setDraft(data)
        setQuery('')
        const changed = data.rows.some((r) => r.changed)
        setFilter(changed ? 'changed' : 'all')
        setReview(false)
        if (changed) setNotice(t('recount'))
        else if (data.version) setNotice(t('draftSaved'))
      } else {
        setBatch(data)
        setChoices(data.rows.map((r) => (r.variantId ? 'skip' : 'new')))
      }
    },
    onError: (e) => {
      if (isApiError(e) && [404, 409].includes(e.status)) {
        setBatch(undefined)
        setDraft(undefined)
        setReview(false)
        setNotice(t('staleWork'))
        setKey(crypto.randomUUID())
      } else
        setNotice(
          t(
            e.message === 'file' || (isApiError(e) && e.status === 400)
              ? 'fileError'
              : 'saveFailed',
          ),
        )
    },
  })
  const rows = draft?.rows ?? []
  const counted = rows.filter((r) => r.quantity !== null)
  const changed = rows.some((r) => r.changed)
  const submitCount = (confirm: boolean) => {
    if (draft)
      request.mutate({
        action: 'review',
        id: draft.id,
        version: draft.version,
        confirm,
        quantities: Object.fromEntries(rows.map((r) => [r.variantId, r.quantity])),
      })
  }
  const busy = request.isPending
  const selected = choices.filter((c) => c !== 'skip').length
  return (
    <DialogContent
      className="w-[min(96vw,48rem)] grid-cols-[minmax(0,1fr)] sm:p-6"
      onInteractOutside={(e) => e.preventDefault()}
    >
      <DialogTitle>{t(mode)}</DialogTitle>
      <DialogDescription>{t(mode === 'import' ? 'importGuide' : 'countGuide')}</DialogDescription>
      <fieldset disabled={busy} className="grid min-w-0 gap-4">
        {mode === 'import' && !batch && (
          <>
            <a
              className="text-sm font-medium text-[var(--color-suite-hover)] underline underline-offset-4 hover:text-text-primary"
              href={'data:text/csv;charset=utf-8,' + encodeURIComponent(template)}
              download="ordexa-products.csv"
            >
              {t('template')}
            </a>
            <p className="type-secondary">{t('templateHint')}</p>
            <Input
              aria-label={t('import')}
              type="file"
              accept=".csv,.xlsx"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) request.mutate(file)
                e.target.value = ''
              }}
            />
          </>
        )}
        {batch && (
          <>
            <p>
              {t('selectedRows')} · {selected} / {batch.rows.length}
            </p>
            <p className="type-secondary">{t('detailsHint')}</p>
            {batch.rows.map((r, i) => (
              <div
                key={r.line}
                className="grid gap-2 rounded-xl border border-border-card bg-surface-shell p-3 text-sm sm:grid-cols-[1fr_12rem] sm:items-center"
              >
                <div className="min-w-0 wrap-anywhere">
                  <strong>
                    #{r.line} · {r.sku} · {r.warehouse}
                  </strong>
                  <p>
                    {r.currentName && r.currentName !== r.name ? r.currentName + ' → ' : ''}
                    {r.name} {optionLabel(r.options)}
                  </p>
                  <p className="tabular-nums">
                    {r.currentPrice ? r.currentPrice + ' → ' : ''}
                    {r.price} MMK · {t('stock')} {r.current} → {r.quantity}
                  </p>
                </div>
                <select
                  aria-label={r.sku + ' ' + r.warehouse}
                  className="field-control"
                  disabled={review}
                  value={choices[i]}
                  onChange={(e) =>
                    setChoices(choices.map((c, j) => (i === j ? (e.target.value as Choice) : c)))
                  }
                >
                  {(r.variantId ? ['skip', 'detailsOnly', 'replace'] : ['new', 'skip']).map((c) => (
                    <option key={c} value={c === 'detailsOnly' ? 'details' : c}>
                      {t(c)}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <div className={footer}>
              {review && (
                <Button variant="ghost" onClick={() => setReview(false)}>
                  {t('back')}
                </Button>
              )}
              <Button
                disabled={!selected}
                onClick={() =>
                  review
                    ? request.mutate({ action: 'apply', id: batch.id, choices })
                    : setReview(true)
                }
              >
                {t(review ? 'confirmImport' : 'review')} · {selected}
              </Button>
            </div>
          </>
        )}
        {mode === 'count' && !draft && (
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              request.mutate({
                action: 'start',
                warehouseId: String(new FormData(e.currentTarget).get('warehouseId')),
              })
            }}
          >
            <WarehouseSelect locations={locations} />
            <Button type="submit">{t('startCount')}</Button>
          </form>
        )}
        {draft && (
          <>
            <strong>
              {locations.find((w) => w.id === draft.warehouseId)?.name} · {counted.length} /{' '}
              {rows.length}
            </strong>
            {!review && (
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  type="search"
                  aria-label={t('search')}
                  placeholder={t('search')}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <select
                  aria-label={t('status')}
                  className="field-control"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  {['all', 'difference', 'changed'].map((k) => (
                    <option key={k} value={k}>
                      {t(k)}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid grid-cols-[minmax(0,1fr)_5rem_4rem] items-center gap-2 text-sm sm:grid-cols-[minmax(0,1fr)_7rem_7rem]">
              <span>
                {t('product')} · {t('stock')}
              </span>
              <span>{t('counted')}</span>
              <span className="text-right">{t('difference')}</span>
              {rows.map((r, i) => {
                const diff = r.quantity === null ? null : r.quantity - r.current
                if (
                  review
                    ? diff === null
                    : ![r.sku, r.name].some((v) =>
                        v.toLowerCase().includes(query.trim().toLowerCase()),
                      ) ||
                      (filter === 'changed' && !r.changed) ||
                      (filter === 'difference' && !diff)
                )
                  return null
                return (
                  <div key={r.variantId} className="contents">
                    <div className="min-w-0 wrap-anywhere">
                      <strong>
                        {r.sku} · {r.current}
                      </strong>
                      <p className="type-secondary">{r.name}</p>
                      {r.changed && <span className="text-danger">{t('changed')}</span>}
                    </div>
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={10000000}
                      readOnly={review}
                      aria-label={t('counted') + ' ' + r.sku}
                      value={r.quantity ?? ''}
                      onChange={(e) => {
                        const quantity = e.target.value === '' ? null : Number(e.target.value)
                        if (
                          quantity !== null &&
                          (!Number.isInteger(quantity) || quantity < 0 || quantity > 10000000)
                        )
                          return
                        setDraft({
                          ...draft,
                          rows: rows.map((item, j) => (i === j ? { ...item, quantity } : item)),
                        })
                      }}
                    />
                    <strong className="text-right tabular-nums">
                      {diff === null ? '—' : diff > 0 ? '+' + diff : diff}
                    </strong>
                  </div>
                )
              })}
            </div>
            <div className={footer}>
              {review ? (
                <Button variant="ghost" onClick={() => setReview(false)}>
                  {t('back')}
                </Button>
              ) : (
                <Button variant="outline" onClick={() => submitCount(false)}>
                  {t('saveDraft')}
                </Button>
              )}
              <Button
                disabled={!counted.length || changed}
                onClick={() => (review ? submitCount(true) : setReview(true))}
              >
                {t(review ? 'confirmCount' : 'review')}
              </Button>
            </div>
          </>
        )}
      </fieldset>
      {busy && <p role="status">{t('loading')}</p>}
      {notice && (
        <p className="rounded-lg bg-surface-shell p-3 text-sm" role="alert">
          {notice}
        </p>
      )}
    </DialogContent>
  )
}
