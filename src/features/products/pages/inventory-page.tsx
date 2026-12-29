import { StockTools } from '../components/stock-tools'
import { useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { Plus, Tags, Warehouse } from 'lucide-react'
import { PageHeader } from '@/shared/components/common/page-header'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import { LoadingState } from '@/shared/components/feedback/loading-state'
import { LoadingSkeleton } from '@/shared/components/feedback/loading-skeleton'
import { ErrorState } from '@/shared/components/feedback/error-state'
import { ToastBanner } from '@/shared/components/feedback/toast-banner'
import { isApiError } from '@/shared/api/api-error'
import { cn } from '@/shared/lib/utils'
import { ProductFilters } from '../components/product-filters'
import { ProductForm } from '../components/product-form'
import { ProductCard } from '../components/product-card'
import { ProductTable } from '../components/product-table'
import { useCatalog } from '../hooks/use-catalog'
import { stockStatus, optionLabel, type Panel } from '../types/catalog'

const titles = {
  create: 'addProduct',
  product: 'editProduct',
  edit: 'editPrice',
  stock: 'recordStock',
  details: 'details',
  category: 'addCategory',
  warehouse: 'addLocation',
}
export function InventoryPage({
  title,
  menuButton,
  businessId,
  readOnly = false,
}: {
  title: string
  menuButton: ReactNode
  businessId: string
  readOnly?: boolean
}) {
  const { t } = useTranslation('products')
  const { rows, categories, warehouses, save, demo } = useCatalog(businessId, readOnly)
  const [params, setParams] = useSearchParams()
  const [panel, setPanel] = useState<Panel>()
  const [notice, setNotice] = useState('')
  const trigger = useRef<HTMLElement | null>(null)
  const canEdit = !readOnly && rows.isSuccess
  const all = rows.data ?? []
  const query = params.get('q')?.trim().toLowerCase() ?? ''
  const category = params.get('category')
  const status = params.get('status')
  const cards = params.get('view') === 'cards'
  const filtered = all.filter(
    (r) =>
      (!category || category === r.category) &&
      (!status || stockStatus(r) === status) &&
      (!query ||
        [r.sku, r.name, r.category, optionLabel(r.options ?? [])].some((v) =>
          v?.toLowerCase().includes(query),
        )),
  )
  function set(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
    setNotice('')
  }
  function open(next: Panel) {
    if (readOnly && next.action !== 'details') return
    if (!panel) trigger.current = document.activeElement as HTMLElement
    save.reset()
    setNotice('')
    setPanel(next)
  }
  function close() {
    if (!save.isPending) setPanel(undefined)
  }
  const error = save.error
  const message = error
    ? isApiError(error)
      ? error.status === 409
        ? 'conflict'
        : error.status === 400
          ? 'invalid'
          : 'saveFailed'
      : demo
        ? error.message === 'shortage'
          ? 'shortage'
          : panel?.action === 'category' || panel?.action === 'warehouse'
            ? 'conflict'
            : 'duplicate'
        : 'saveFailed'
    : ''
  const needsOptions = panel?.action === 'create' || panel?.action === 'product'
  const failure = categories.isError || warehouses.isError
  return (
    <>
      <PageHeader
        title={title}
        menuButton={menuButton}
        actions={
          readOnly ? (
            <span className="type-secondary">{t('readOnly')}</span>
          ) : (
            <div className="flex w-full flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!canEdit}
                onClick={() => open({ action: 'category' })}
              >
                <Tags size={16} aria-hidden />
                {t('addCategory')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!canEdit}
                onClick={() => open({ action: 'warehouse' })}
              >
                <Warehouse size={16} aria-hidden />
                {t('addLocation')}
              </Button>
              {!demo && canEdit && warehouses.data?.length ? (
                <>
                  <StockTools
                    shop={businessId}
                    locations={warehouses.data}
                    onSaved={() => setNotice(t('updated'))}
                  />
                </>
              ) : null}
              <Button
                className="grow sm:grow-0"
                disabled={!canEdit}
                onClick={() => open({ action: 'create' })}
              >
                <Plus size={18} aria-hidden />
                {t('addProduct')}
              </Button>
            </div>
          )
        }
      />
      <div className="@container mx-auto flex w-full max-w-6xl flex-col gap-5 p-panel md:p-6">
        {demo && <p className="type-secondary">{t('demo')}</p>}
        {notice && <ToastBanner kind="success" message={notice} onDismiss={() => setNotice('')} />}
        {rows.isPending ? (
          <LoadingSkeleton rows={5} />
        ) : rows.isError ? (
          <ErrorState
            title={t('loadFailed')}
            retryLabel={t('retry')}
            onRetry={() => void rows.refetch()}
          />
        ) : (
          <>
            <ProductFilters rows={all} params={params} set={set} />
            <div className="flex items-center justify-between gap-3">
              <h2 className="type-subsection">
                {t('title')}{' '}
                <span className="ml-1 text-muted-text tabular-nums">({filtered.length})</span>
              </h2>
              {(query || category || status) && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setParams(cards ? { view: 'cards' } : {}, { replace: true })}
                >
                  {t('clear')}
                </Button>
              )}
            </div>
            {!filtered.length ? (
              <EmptyState
                title={t(all.length ? 'noMatch' : 'empty')}
                description={t(all.length ? 'trySearch' : readOnly ? 'emptyStaff' : 'firstProduct')}
              />
            ) : (
              <>
                {!cards && (
                  <div className="hidden overflow-hidden rounded-ds-lg border border-border-card @4xl:block">
                    <ProductTable rows={filtered} open={open} readOnly={readOnly} />
                  </div>
                )}
                <div
                  className={cn(
                    'grid gap-3 @2xl:grid-cols-2',
                    cards ? '@5xl:grid-cols-3' : '@4xl:hidden',
                  )}
                >
                  {filtered.map((row) => (
                    <ProductCard key={row.id} row={row} open={open} readOnly={readOnly} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
      <Dialog
        open={!!panel && (!readOnly || panel.action === 'details')}
        onOpenChange={(value) => {
          if (!value) close()
        }}
      >
        {panel && (
          <DialogContent
            key={panel.action}
            className={cn(
              'grid-cols-[minmax(0,1fr)] scroll-pb-28 sm:p-6',
              panel.action === 'create' && 'w-[min(94vw,44rem)]',
            )}
            onCloseAutoFocus={(e) => {
              e.preventDefault()
              trigger.current?.focus()
            }}
            onInteractOutside={(e) => {
              if (panel.action !== 'details') e.preventDefault()
            }}
          >
            <DialogTitle>
              {t(panel.action === 'create' && panel.row ? 'addVariant' : titles[panel.action])}
            </DialogTitle>
            <DialogDescription>
              {t(
                demo
                  ? 'demo'
                  : panel.action === 'create'
                    ? 'createHint'
                    : panel.action === 'stock'
                      ? 'stockHint'
                      : 'liveHint',
              )}
            </DialogDescription>
            {needsOptions && failure ? (
              <ErrorState
                title={t('loadFailed')}
                retryLabel={t('retry')}
                onRetry={() => {
                  void categories.refetch()
                  void warehouses.refetch()
                }}
              />
            ) : needsOptions && (categories.isPending || warehouses.isPending) ? (
              <LoadingState label={t('loading')} />
            ) : (
              <ProductForm
                panel={panel}
                businessId={businessId}
                open={open}
                close={close}
                pending={save.isPending}
                error={message}
                rows={all}
                categories={categories.data ?? []}
                warehouses={warehouses.data ?? []}
                readOnly={readOnly}
                demo={demo}
                save={(cmd) =>
                  save.mutate(cmd, {
                    onSuccess: () => {
                      setPanel(undefined)
                      setNotice(t(demo ? 'saved' : 'updated'))
                    },
                  })
                }
              />
            )}
          </DialogContent>
        )}
      </Dialog>
    </>
  )
}
