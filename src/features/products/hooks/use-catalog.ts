import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { command } from '@/shared/api/command'
import { isDemoWorkspace } from '@/shared/constants/app.constants'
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
      isDemoWorkspace(id)
        ? readPreview().history.filter((h) => h.variantId === variantId)
        : listStockMovements(id, undefined, variantId),
  })
}
export function useCatalog(id: string, readOnly: boolean) {
  const client = useQueryClient()
  const demo = isDemoWorkspace(id)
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
  const save = useMutation({
    mutationFn: async (cmd: CatalogCommand) => {
      if (readOnly) throw Error('forbidden')
      if (demo) return savePreview(cmd)
      const intent = 'row' in cmd ? { ...cmd, row: cmd.row.id } : cmd
      await command(id, intent, (key) => saveCatalog(id, cmd, key))
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['businesses', id] })
    },
  })
  return { rows, categories, warehouses, save, demo }
}
