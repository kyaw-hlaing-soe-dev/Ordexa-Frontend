import { Table } from '@/shared/components/data-table/table'
import type { ReactNode } from 'react'
import { Button } from '@/shared/components/ui/button'

export interface Column<T> {
  numeric?: boolean
  label: string
  cell: (row: T) => ReactNode
}

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  mobile,
  label,
}: {
  rows: T[]
  mobile?: (row: T) => ReactNode
  columns: Column<T>[]
  label: string
}) {
  return (
    <div className="@container overflow-hidden rounded-ds-lg border border-border-card bg-surface shadow-panel [overflow-wrap:anywhere]">
      <Table aria-label={label} className="hidden w-full @3xl:table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.label}
                className={c.numeric ? 'tabular-nums text-right' : undefined}
                scope="col"
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-row-hover last:[&>td]:border-b-0">
              {columns.map((c) => (
                <td key={c.label} className={c.numeric ? 'tabular-nums text-right' : undefined}>
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
      <ul aria-label={label} className="divide-y divide-border-card @3xl:hidden">
        {rows.map((row) => (
          <li className="space-y-2 p-panel text-sm focus-within:bg-row-hover" key={row.id}>
            {mobile
              ? mobile(row)
              : columns.map((c, i) => (
                  <div key={c.label} className="flex items-center justify-between gap-3">
                    {i > 0 && <span className="text-sm text-muted-text">{c.label}</span>}
                    <div
                      className={
                        i
                          ? 'min-w-0 text-right'
                          : 'w-full border-b border-border-card pb-2 font-semibold text-text-primary'
                      }
                    >
                      {c.cell(row)}
                    </div>
                  </div>
                ))}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function TableToolbar({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-between gap-3">{children}</div>
}

export function Pagination({
  page,
  pages,
  onChange,
  previous,
  next,
}: {
  page: number
  pages: number
  onChange: (page: number) => void
  previous: string
  next: string
}) {
  if (pages < 2) return null
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        {previous}
      </Button>
      <span className="font-medium tabular-nums text-muted-text" aria-live="polite">
        {page} / {pages}
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        {next}
      </Button>
    </div>
  )
}
