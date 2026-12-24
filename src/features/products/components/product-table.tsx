import { useTranslation } from 'react-i18next'
import { Details, Identity, Status, type Row } from './product-card'
import type { Update } from './product-form'
export function ProductTable({ rows, update }: { rows: Row[]; update: Update }) {
  const { t } = useTranslation('products')
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface-shell">
          <tr>
            {['product', 'category', 'inStock', 'status', ''].map((k, i) => (
              <th key={k} scope="col" className="p-3 [&:nth-child(3)]:text-right">
                {i === 4 ? <span className="sr-only">{t('details')}</span> : t(k)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.sku} className="border-t border-border-card hover:bg-row-hover">
              <td className="max-w-60 p-3">
                <Identity row={row} />
              </td>
              <td className="max-w-48 break-words p-3">{row.category}</td>
              <td className="p-3 text-right tabular-nums">{row.inStock}</td>
              <td className="p-3">
                <Status row={row} />
              </td>
              <td className="p-3 text-right">
                <Details row={row} update={update} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
