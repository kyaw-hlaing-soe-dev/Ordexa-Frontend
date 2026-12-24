import { ProductForm, type Update } from './product-form'
import { addProduct, createProductSku, editProduct } from '../utils/demo-inventory'
import type { Product } from '../types/inventory.types'

const PRODUCT_FIELDS = [
  { key: 'name' },
  { key: 'category' },
  { key: 'color', optional: true },
  { key: 'size', optional: true },
]

export function VariantEditor({ update, product }: { update: Update; product?: Product }) {
  return (
    <ProductForm
      action={product ? 'addVariant' : 'addProduct'}
      primary={!product}
      update={update}
      fields={
        product
          ? [
              { key: 'color', optional: true, initial: product.color },
              { key: 'size', optional: true, initial: product.size },
            ]
          : PRODUCT_FIELDS
      }
      apply={(draft, values) => {
        const name = product?.name ?? values.name
        const category = product?.category ?? values.category
        const color = values.color ?? ''
        const size = values.size ?? ''
        addProduct(draft, {
          name,
          category,
          sku: createProductSku(draft, name, color, size),
          size,
          color,
          pack: product?.pack ?? 1,
          reorder: product?.reorder ?? 5,
          policy: product?.policy ?? 'FIFO',
        })
      }}
    />
  )
}

export function ProductEditor({ update, product }: { update: Update; product: Product }) {
  return (
    <ProductForm
      action="editProduct"
      update={update}
      fields={PRODUCT_FIELDS.map((field) => ({
        ...field,
        initial: product[field.key as keyof Pick<Product, 'name' | 'category' | 'color' | 'size'>],
      }))}
      apply={(draft, values) =>
        editProduct(draft, product.sku, {
          name: values.name,
          category: values.category,
          color: values.color ?? '',
          size: values.size ?? '',
        })
      }
    />
  )
}
