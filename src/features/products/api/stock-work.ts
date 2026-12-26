import { apiClient } from '@/shared/api/client'
import type { operations } from '@/shared/api/generated/schema'
export type Work = operations['inventoryWork']['requestBody']['content']['application/json']
export type Choice = Extract<Work, { action: 'apply' }>['choices'][number]
export type ImportRow = {
  line: number
  sku: string
  warehouse: string
  name: string
  currentName: string | null
  price: string
  currentPrice: string | null
  current: number
  quantity: number
  variantId: string | null
  options: { name: string; value: string }[]
}
export type CountRow = {
  variantId: string
  name: string
  sku: string
  current: number
  quantity: number | null
  changed: boolean
}
export type ImportDraft = { id: string; rows: ImportRow[] }
export type CountDraft = { id: string; version: number; warehouseId: string; rows: CountRow[] }
type Result = ImportDraft | CountDraft | { done: true } | { errors: number[] }
export async function stockWork(id: string, body: Work, idempotencyKey: string) {
  return (
    await apiClient.post<{ data: Result }>(
      '/businesses/' + encodeURIComponent(id) + '/inventory/work',
      body,
      { idempotencyKey },
    )
  ).data
}
export async function spreadsheet(file: File): Promise<Work> {
  if (!file.size || file.size > 65536 || !/(\.xlsx|\.csv)$/i.test(file.name)) throw Error('file')
  const bytes = new Uint8Array(await file.arrayBuffer())
  return {
    action: 'preview',
    format: file.name.toLowerCase().endsWith('.xlsx') ? 'xlsx' : 'csv',
    file: btoa(String.fromCharCode(...bytes)),
  }
}
