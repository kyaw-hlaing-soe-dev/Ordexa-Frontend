import { Table } from '@/shared/components/data-table/table'
import { useTranslation } from 'react-i18next'
import type { ProductRow } from '../api/products.api'
import { Identity, Status, RowActions, type Actions } from './product-card'
export function ProductTable({ rows, ...actions }: Actions & { rows: ProductRow[] }) {
  const { t } = useTranslation('products')
  return (
    <Table aria-label={t('title')} className="w-full text-left text-sm">
      <thead className="bg-surface-shell text-muted-text">
        <tr>
          {['product', 'price', 'stock', 'status'].map((k) => (
            <th
              key={k}
              scope="col"
              className="px-4 py-3 font-medium [&:nth-child(2)]:text-right [&:nth-child(3)]:text-right"
            >
              {t(k)}
            </th>
          ))}
          <th scope="col">
            <span className="sr-only">{t('details')}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className="border-t border-border-card hover:bg-row-hover">
            <td className="max-w-64 p-4">
              <Identity row={row} />
              {row.category && (
                <p className="type-secondary ml-[52px] wrap-anywhere">{row.category}</p>
              )}
            </td>
            <td className="px-4 text-right tabular-nums">
              {Number(row.price).toLocaleString('en-US')} MMK
            </td>
            <td className="px-4 text-right font-semibold tabular-nums">{row.remaining}</td>
            <td className="px-4">
              <Status row={row} />
            </td>
            <td className="pr-3">
              <RowActions row={row} {...actions} />
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
