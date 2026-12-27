import { expect, it } from 'vitest'
import { readTelegram } from '../utils/telegram'
const products = [
  { id: 'one', sku: 'BOOK-BLUE', name: 'Book · Blue', price: '12000', remaining: 4 },
]
it('matches forwarded Myanmar details and flags conflicting prices', () => {
  const draft = readTelegram(
    ['အမည်: မောင်မောင်\nဖုန်း: +၉၅၉၁၂၃၄၅၆၇၈၉', 'လိပ်စာ: ရန်ကုန်', 'sku=BOOK-BLUE qty=၂ @13000'],
    products,
  )
  expect(draft).toMatchObject({
    phone: '09123456789',
    name: 'မောင်မောင်',
    address: 'ရန်ကုန်',
    cart: { one: 2 },
  })
  expect(draft.prices).toHaveLength(1)
})
it('requires review of multiple phones and ambiguous products', () => {
  const draft = readTelegram(
    ['09123456789', '09765432100', 'Book Blue x2'],
    [...products, { ...products[0], id: 'two' }],
  )
  expect(draft.phone).toBe('')
  expect(draft.cart).toEqual({})
  expect(draft.unmatched).toContain('Book Blue x2')
})
