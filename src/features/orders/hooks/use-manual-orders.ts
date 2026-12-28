import { useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { manualApi, type Receipt, type Quote } from '../api/manual'
import type { Translate } from '../types/translate'

export function useManualOrders(shop: string, staff: boolean) {
  const api = manualApi(shop)
  const client = useQueryClient()
  const scope = ['businesses', shop]
  const orders = useQuery({
    queryKey: [...scope, 'orders', 'queue', staff],
    queryFn: () => api.orders(staff),
    refetchInterval: 30000,
  })
  const products = useQuery({ queryKey: [...scope, 'products', 'manual'], queryFn: api.products })
  const warehouses = useQuery({
    queryKey: [...scope, 'warehouses', 'manual'],
    queryFn: api.warehouses,
  })
  const settings = useQuery({
    queryKey: [...scope, 'settings'],
    queryFn: api.settings,
    staleTime: 30_000,
  })

  return {
    orders,
    products,
    warehouses,
    settings,
    refresh: () => client.invalidateQueries({ queryKey: scope }),
  }
}

export function useOrderAction(
  shop: string,
  order: Receipt | undefined,
  select: (id: string) => void,
  refresh: () => Promise<void>,
  refetch: () => Promise<unknown>,
  t: Translate,
) {
  const api = manualApi(shop)
  const pending = useRef(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function save(action: string, data: object = {}): Promise<Quote | undefined> {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setMessage('')
    try {
      const result =
        action === 'new'
          ? await api.create(data)
          : order
            ? await api.act(order, action, data)
            : undefined
      if (result && 'fee' in result) return result
      if (result && 'id' in result && typeof result.id === 'string') select(result.id)
      if (action !== 'new' && order) select(order.id)
      await refresh()
    } catch {
      setMessage(
        action === 'confirm'
          ? t(
              'Could not confirm. Check available stock and payment.',
              'အတည်မပြုနိုင်ပါ။ လက်ကျန်နှင့် ငွေချေမှုကို စစ်ပါ။',
            )
          : t(
              'Could not save. Check the details and latest status before retrying.',
              'မသိမ်းနိုင်ပါ။ အချက်အလက်နှင့် အခြေအနေကို ပြန်စစ်ပါ။',
            ),
      )
      void refetch()
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  return { busy, message, setMessage, save }
}
