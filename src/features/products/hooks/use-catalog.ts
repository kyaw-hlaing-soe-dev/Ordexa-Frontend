import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import {
  listStockMovements,
  listProducts,
  listProductCategories,
  listWarehouses,
} from '../api/products.api'
import { readPreview, savePreview } from '../api/preview'
import { saveCatalog } from '../api/catalog'
import type { CatalogCommand } from '../types/catalog'

export function useMovements(id: string, variantId: string, enabled: boolean) {
  return useQuery({
    queryKey: ['businesses', id, 'inventory', 'history', variantId],
    enabled,
    queryFn: async () =>
      id === 'demo'
        ? readPreview().history.filter((h) => h.variantId === variantId)
        : listStockMovements(id, undefined, variantId),
  })
}
export function useCatalog(id: string, readOnly: boolean) {
  const client = useQueryClient()
  const demo = id === 'demo'
  const base = ['businesses', id, 'products']
  const rows = useQuery({
    queryKey: [...base, 'catalog'],
    queryFn: () => (demo ? readPreview().rows : listProducts(id)),
  })
  const categories = useQuery({
    queryKey: [...base, 'categories'],
    queryFn: () => (demo ? readPreview().categories : listProductCategories(id)),
    enabled: !readOnly,
  })
  const warehouses = useQuery({
    queryKey: [...base, 'warehouses'],
    queryFn: () => (demo ? readPreview().warehouses : listWarehouses(id)),
    enabled: !readOnly,
  })
  const intent = useRef<{ body: string; key: string } | null>(null)
  const save = useMutation({
    mutationFn: async (cmd: CatalogCommand) => {
      if (readOnly) throw Error('forbidden')
      if (demo) return savePreview(cmd)
      const body = JSON.stringify([id, cmd])
      if (intent.current?.body !== body) intent.current = { body, key: crypto.randomUUID() }
      await saveCatalog(id, cmd, intent.current.key)
    },
    onSuccess: async () => {
      intent.current = null
      await client.invalidateQueries({ queryKey: ['businesses', id] })
    },
  })
  return { rows, categories, warehouses, save, demo }
}
