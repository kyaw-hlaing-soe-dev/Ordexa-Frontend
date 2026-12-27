import { Table } from '@/shared/components/data-table/table'
import type { ReactNode } from 'react'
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
    <div className="@container rounded-ds-lg border bg-surface [overflow-wrap:anywhere]">
      <Table aria-label={label} className="hidden w-full @3xl:table">
        <thead className="bg-row-hover text-brand-hover">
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
      <ul aria-label={label} className="divide-y @3xl:hidden">
        {rows.map((row) => (
          <li className="space-y-2 p-panel text-sm" key={row.id}>
            {mobile
              ? mobile(row)
              : columns.map((c, i) => (
                  <div key={c.label} className="flex items-center justify-between gap-3">
                    {i > 0 && <span className="text-sm text-muted-text">{c.label}</span>}
                    <div className={i ? 'text-right' : 'font-semibold'}>{c.cell(row)}</div>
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
      <button
        className="min-h-11 rounded-md border px-3 disabled:opacity-60"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        {previous}
      </button>
      <span aria-live="polite">
        {page} / {pages}
      </span>
      <button
        className="min-h-11 rounded-md border px-3 disabled:opacity-60"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        {next}
      </button>
    </div>
  )
}
