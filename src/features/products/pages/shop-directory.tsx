import { useLocation, useNavigate } from 'react-router'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Download, Search, ArrowLeft } from 'lucide-react'
import { isDemoWorkspace } from '@/shared/constants/app.constants'
import { PageHeader } from '@/shared/components/common/page-header'
import { WorkspaceCard } from '@/shared/components/common/workspace-card'
import { DataTable, Pagination, TableToolbar } from '@/shared/components/data-table/data-table'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { InventoryPage } from './inventory-page'
import { listCustomers, downloadCustomerExport } from '../api/customers.api'
import { CustomerProfile, Editor } from './customer-profile'

// Back from an order restores the buyer. A fresh page load starts at the directory.
const directorySession = performance.timeOrigin
type DirectoryProps = {
  businessId: string
  readOnly?: boolean
  kind: 'products' | 'customers'
  title: string
  menuButton: ReactNode
}
export function ShopDirectory(props: DirectoryProps) {
  return props.kind === 'products' ? (
    <InventoryPage {...props} />
  ) : (
    <CustomerDirectory key={props.businessId} {...props} />
  )
}
function CustomerDirectory({ businessId: shop, readOnly, title, menuButton }: DirectoryProps) {
  const { i18n } = useTranslation()
  const t = (en: string, my: string) => (i18n.language.startsWith('my') ? my : en)
  const location = useLocation()
  const navigate = useNavigate()
  const active =
    location.state?.customerShop === shop && location.state.directorySession === directorySession
      ? (location.state.customerId as string | undefined)
      : undefined
  function open(customerId?: string) {
    void navigate(location.pathname + location.search, {
      replace: true,
      state: { customerShop: shop, customerId, directorySession },
    })
  }
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const [page, setPage] = useState(1)
  const [failed, setFailed] = useState(false)
  const client = useQueryClient()
  const list = useQuery({
    queryKey: ['businesses', shop, 'customers', search, page],
    queryFn: () => listCustomers(shop, search, page, 20),
    enabled: !active,
    retry: false,
  })
  function refresh(id?: string) {
    void client.invalidateQueries({ queryKey: ['businesses', shop] })
    open(id)
  }
  const back = () => open(undefined)
  return (
    <>
      <PageHeader
        title={title}
        menuButton={menuButton}
        actions={
          active ? (
            <Button variant="outline" onClick={back}>
              <ArrowLeft size={16} />
              {t('All customers', 'ဖောက်သည်အားလုံး')}
            </Button>
          ) : (
            !readOnly && (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setFailed(false)
                    void downloadCustomerExport(shop).catch(() => setFailed(true))
                  }}
                >
                  <Download size={16} />
                  {t('Export CSV', 'CSV ထုတ်ရန်')}
                </Button>
                <Button onClick={() => open('new')}>
                  <Plus size={16} />
                  {t('Add new', 'အသစ်ထည့်မယ်')}
                </Button>
              </div>
            )
          )
        }
      />
      <div className="@container mx-auto max-w-6xl space-y-4 p-panel wrap-anywhere md:p-6">
        {isDemoWorkspace(shop) && (
          <p className="type-secondary">
            {t(
              'Demo customers · Changes reset on reload.',
              'နမူနာဖောက်သည်များ · စာမျက်နှာပြန်ဖွင့်လျှင် ပြောင်းလဲမှုများ ပျောက်ပါမည်။',
            )}
          </p>
        )}
        {active === 'new' ? (
          <Editor t={t} shop={shop} cancel={back} done={refresh} />
        ) : active ? (
          <CustomerProfile key={active} shop={shop} id={active} t={t} done={refresh} />
        ) : (
          <>
            {failed && (
              <p role="alert">{t('Export failed. Try again.', 'ဖိုင်ထုတ်မရပါ။ ထပ်ကြိုးစားပါ။')}</p>
            )}
            <WorkspaceCard>
              <TableToolbar>
                <form
                  className="flex min-w-0 flex-1 flex-wrap gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    setPage(1)
                    setSearch(draft.trim())
                  }}
                >
                  <Input
                    type="search"
                    className="min-w-0 flex-1 basis-44"
                    maxLength={120}
                    aria-label={t('Search customers', 'ဖောက်သည်ရှာရန်')}
                    placeholder={t('Name or phone number', 'အမည် သို့မဟုတ် ဖုန်းနံပါတ်')}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <Button>
                    <Search size={16} />
                    {t('Search', 'ရှာရန်')}
                  </Button>
                  {search && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setDraft('')
                        setSearch('')
                        setPage(1)
                      }}
                    >
                      {t('Clear', 'ရှင်းရန်')}
                    </Button>
                  )}
                </form>
                {list.data && (
                  <p className="type-secondary">
                    {list.data.total} {t('customers', 'ဦး')}
                  </p>
                )}
              </TableToolbar>
            </WorkspaceCard>
            {list.isError ? (
              <Button variant="outline" onClick={() => list.refetch()}>
                {t('Could not load. Retry', 'မရပါ။ ထပ်ကြိုးစားရန်')}
              </Button>
            ) : !list.data ? (
              <p role="status">{t('Loading…', 'ခဏစောင့်ပါ…')}</p>
            ) : (
              <>
                {list.data.items.length ? (
                  <DataTable
                    label={title}
                    rows={list.data.items}
                    columns={[
                      {
                        label: t('Customer', 'ဖောက်သည်'),
                        cell: (c) => (
                          <button
                            className="min-h-11 text-left font-semibold underline underline-offset-4"
                            onClick={() => open(c.id)}
                          >
                            {c.name}
                          </button>
                        ),
                      },
                      { label: t('Phone', 'ဖုန်း'), cell: (c) => c.phone || '—' },
                      { label: t('Default address', 'မူလလိပ်စာ'), cell: (c) => c.address || '—' },
                      {
                        label: t('Added', 'ထည့်သည့်ရက်'),
                        cell: (c) =>
                          new Date(c.createdAt).toLocaleDateString('en-GB', {
                            timeZone: 'Asia/Yangon',
                          }),
                      },
                    ]}
                  />
                ) : (
                  <WorkspaceCard>
                    {t('No customers found', 'ဖောက်သည် မရှိသေးပါ')}
                    {page > 1 && (
                      <Button onClick={() => setPage(1)}>{t('First page', 'ပထမစာမျက်နှာ')}</Button>
                    )}
                  </WorkspaceCard>
                )}
                <Pagination
                  page={page}
                  pages={Math.ceil(list.data.total / 20)}
                  onChange={setPage}
                  previous={t('Previous', 'ရှေ့သို့')}
                  next={t('Next', 'နောက်သို့')}
                />
              </>
            )}
          </>
        )}
      </div>
    </>
  )
}
