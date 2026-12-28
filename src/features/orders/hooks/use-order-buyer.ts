import { useEffect, useRef, useState } from 'react'
import { manualApi, type Contact } from '../api/manual'
import type { Translate } from '../types/translate'

export function useOrderBuyer(
  shop: string,
  suggestions: { phone: string; name: string; address: string },
  t: Translate,
) {
  const [phone, setPhone] = useState(suggestions.phone)
  const [name, setName] = useState(suggestions.name)
  const [address, setAddress] = useState(suggestions.address)
  const [message, setMessage] = useState('')
  const [matches, setMatches] = useState<Contact['matches']>([])
  const [selected, setSelected] = useState<Contact['selected']>(null)
  const [newBuyer, setNewBuyer] = useState(false)
  const [index, setIndex] = useState(-1)
  const [busy, setBusy] = useState(false)
  const request = useRef(0)

  useEffect(
    () => () => {
      request.current++
    },
    [shop],
  )

  function resetBuyer() {
    if (selected) {
      setName('')
      setAddress('')
    }
    setSelected(null)
    setMatches([])
    setNewBuyer(false)
    setIndex(-1)
    setMessage('')
    request.current++
    setBusy(false)
  }

  async function lookup(id?: string) {
    if (id) {
      setSelected(null)
      setName('')
      setAddress('')
      setIndex(-1)
      setNewBuyer(false)
    }
    const current = ++request.current
    setBusy(true)
    setMessage('')
    try {
      const result = await manualApi(shop).contact(phone, id)
      if (current !== request.current) return false
      if (result.selected) {
        const buyer = result.selected
        setSelected(buyer)
        setName(buyer.name)
        setAddress(suggestions.address || (buyer.addresses[0]?.value ?? ''))
        setIndex(
          suggestions.address
            ? buyer.addresses.findIndex((a) => a.value === suggestions.address)
            : buyer.addresses.length
              ? 0
              : -1,
        )
        setNewBuyer(false)
      } else {
        setMatches(result.matches)
        if (result.matches.length) {
          setMessage(
            t('Choose a customer or create a separate profile.', 'ဝယ်သူရွေးပါ သို့မဟုတ် အသစ်ဖန်တီးပါ။'),
          )
          return false
        }
        setMessage(t('New customer', 'ဝယ်သူအသစ်'))
      }
      return true
    } catch {
      if (current === request.current)
        setMessage(t('Lookup failed. Try again.', 'ရှာမရပါ။ ထပ်ကြိုးစားပါ။'))
      return false
    } finally {
      if (current === request.current) setBusy(false)
    }
  }

  return {
    phone,
    setPhone,
    name,
    setName,
    address,
    setAddress,
    message,
    setMessage,
    matches,
    selected,
    setSelected,
    newBuyer,
    setNewBuyer,
    index,
    setIndex,
    busy,
    resetBuyer,
    lookup,
  }
}
