import { StatCard } from '@/shared/components/common/stat-card'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { DataTable, type Column } from '@/shared/components/data-table/data-table'
import { TablePagination } from '@/shared/components/data-table/table-pagination'
import { SearchInput } from '@/shared/components/common/search-input'
import { Button } from '@/shared/components/ui/button'
import { StatusBadge } from '@/shared/components/common/status-badge'
import { EmptyState } from '@/shared/components/feedback/empty-state'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/shared/components/ui/dialog'
import { base, useAdmin, useFilters, useCopy } from '../hooks/use-admin'
export function Search() {
  const { t } = useCopy()
  const { get, set } = useFilters()
  return (
    <SearchInput
      aria-label={t('search')}
      placeholder={t('search')}
      value={get('q')}
      onChange={(e) => set('q', e.target.value)}
    />
  )
}
export function Filter({
  name,
  options,
  first,
  labels,
}: {
  name: string
  options: readonly string[]
  first?: string
  labels?: Record<string, string>
}) {
  const { get, set } = useFilters()
  const { t } = useCopy()
  return (
    <select
      aria-label={t(name)}
      className="field-control max-w-full sm:w-auto"
      value={get(name)}
      onChange={(e) => set(name, e.target.value)}
    >
      <option value="">{t(first ?? name)}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {labels?.[o] ?? t(o)}
        </option>
      ))}
    </select>
  )
}
export function List<T extends { id: string }>({
  rows,
  columns,
  label,
  compact = false,
}: {
  rows: T[]
  columns: Column<T>[]
  label: string
  compact?: boolean
}) {
  const { get, set, clear } = useFilters()
  const { t } = useCopy()
  const pages = Math.ceil(rows.length / 8)
  const page = Math.min(pages, Math.max(1, Math.floor(Number(get('page')) || 1)))
  if (!rows.length)
    return (
      <EmptyState
        title={t('empty')}
        action={
          !compact && (
            <Button variant="outline" onClick={clear}>
              {t('clear')}
            </Button>
          )
        }
      />
    )
  return (
    <div className="space-y-3">
      <DataTable
        label={t(label)}
        rows={compact ? rows : rows.slice((page - 1) * 8, page * 8)}
        columns={columns}
      />
      {!compact && (
        <TablePagination
          page={page}
          pages={pages}
          previous={t('previous')}
          next={t('next')}
          onPage={(n) => set('page', String(n))}
        />
      )}
    </div>
  )
}
export function Status({ active }: { active: boolean }) {
  const { t } = useCopy()
  return (
    <StatusBadge tone={active ? 'suite' : 'danger'} label={t(active ? 'active' : 'suspended')} />
  )
}
export function RecordLink({
  row,
  kind = 'users',
}: {
  row: { id: string; name: string }
  kind?: 'users' | 'businesses'
}) {
  return (
    <Link
      className="font-semibold text-[var(--color-suite-hover)] underline-offset-4 hover:text-text-primary hover:underline"
      to={base + '/' + kind + '/' + row.id}
    >
      {row.name}
    </Link>
  )
}
export function Editor({
  trigger,
  title,
  description,
  children,
  drawer = false,
}: {
  trigger: ReactNode
  title: string
  description: string
  children: (close: () => void) => ReactNode
  drawer?: boolean
}) {
  const [open, set] = useState(false)
  const { error, dismissError } = useAdmin()
  const { t } = useCopy()
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        dismissError()
        set(next)
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        closeLabel={t('close')}
        className={
          drawer
            ? 'top-0 right-0 left-auto h-dvh max-h-dvh w-full max-w-md translate-x-0 translate-y-0 content-start rounded-none overflow-y-auto p-6'
            : ''
        }
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        {children(() => set(false))}
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}
export function Actions({
  close,
  label = 'save',
  danger = false,
}: {
  close: () => void
  label?: string
  danger?: boolean
}) {
  const { t } = useCopy()
  const { busy } = useAdmin()
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button type="button" variant="outline" onClick={close}>
        {t('cancel')}
      </Button>
      <Button type="submit" disabled={busy} variant={danger ? 'destructive' : 'default'}>
        {t(label)}
      </Button>
    </div>
  )
}
export function Period() {
  return <Filter name="period" first="last30" options={['today', 'last7', 'last90', 'month']} />
}

export function Metrics({ items }: { items: [string, string | number][] }) {
  const { t, lang } = useCopy()
  return (
    <div className="metric-strip grid-cols-2 sm:grid-cols-4">
      {items.map(([key, v]) => (
        <StatCard key={key} label={t(key)} value={v.toLocaleString(lang)} />
      ))}{' '}
    </div>
  )
}
