import { useState } from 'react'
import { manualApi, type Product } from '../api/manual'
export type Translate = (en: string, my: string) => string
export function ManualEntry({
  t,
  products,
  shop,
  submit,
}: {
  t: Translate
  products: Product[]
  shop: string
  submit: (body: object) => void
}) {
  const [phone, setPhone] = useState(''),
    [name, setName] = useState(''),
    [address, setAddress] = useState(''),
    [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [discount, setDiscount] = useState(0),
    [deliveryFee, setFee] = useState(0)
  const lines = products.filter((p) => p.id in cart)
  const subtotal = lines.reduce((sum, p) => sum + Number(p.price) * cart[p.id], 0)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const paymentMethod = String(data.get('method'))
        submit({
          phone,
          customerName: name,
          deliveryAddress: address,
          discount,
          deliveryFee,
          notes: data.get('notes'),
          paymentMethod,
          paymentStatus: paymentMethod === 'Cash on Delivery' ? 'COD' : 'Prepaid',
          items: lines.map((p) => ({ productId: p.id, quantity: cart[p.id] })),
        })
      }}
    >
      <h2>{t('New order', 'အော်ဒါအသစ်')}</h2>
      <div className="flex items-end gap-2">
        <label className="min-w-0 flex-1">
          {t('Phone', 'ဖုန်း')}
          <input
            required
            minLength={5}
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value)
              setMessage('')
            }}
          />
        </label>
        <button
          type="button"
          disabled={phone.length < 5}
          onClick={async (e) => {
            const field = e.currentTarget.form?.querySelector('input')
            try {
              const customer = await manualApi(shop).contact(phone)
              if (field?.value !== phone) return
              if (customer) {
                setName(customer.name)
                setAddress(customer.address ?? '')
              }
              setMessage(customer ? t('Contact loaded', 'တွေ့ရှိပါသည်') : t('New customer', 'ဝယ်သူအသစ်'))
            } catch {
              setMessage(t('Lookup failed', 'ရှာမရပါ'))
            }
          }}
        >
          {t('Find customer', 'ဝယ်သူရှာရန်')}
        </button>
      </div>
      <span role="status">{message}</span>
      <label>
        {t('Customer name', 'ဝယ်သူအမည်')}
        <input required value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        {t('Delivery address', 'ပို့ရမည့်လိပ်စာ')}
        <input required value={address} onChange={(e) => setAddress(e.target.value)} />
      </label>
      <label>
        {t('Find items by name or SKU', 'ပစ္စည်းအမည် သို့ SKU ရှာရန်')}
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      <div className="product-picker">
        {products
          .filter((p) => (p.sku + ' ' + p.name).toLowerCase().includes(search.toLowerCase()))
          .map((p) => (
            <button
              className="w-full text-left"
              key={p.id}
              type="button"
              onClick={() => setCart({ ...cart, [p.id]: (cart[p.id] ?? 0) + 1 })}
            >
              <span className="order-split">
                <span>
                  {p.name}
                  <small>
                    {p.sku} · {t('Available', 'လက်ကျန်')} {p.remaining}
                  </small>
                </span>
                <span>
                  {Number(p.price).toLocaleString()} <b>＋</b>
                </span>
              </span>
            </button>
          ))}
      </div>
      {lines.map((p) => (
        <div className="flex items-end gap-2" key={p.id}>
          <label className="flex-1">
            {p.name} × {p.price}
            <input
              type="number"
              required
              min={1}
              max={100000}
              value={cart[p.id] || ''}
              onChange={(e) => setCart({ ...cart, [p.id]: Number(e.target.value) })}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              const next = { ...cart }
              delete next[p.id]
              setCart(next)
            }}
          >
            {t('Remove', 'ဖယ်ရန်')}
          </button>
        </div>
      ))}
      <div className="grid grid-cols-2 gap-3">
        <label>
          {t('Discount', 'လျှော့စျေး')}
          <input
            type="number"
            min={0}
            max={subtotal}
            onChange={(e) => setDiscount(Number(e.target.value))}
          />
        </label>
        <label>
          {t('Delivery fee', 'ပို့ခ')}
          <input type="number" min={0} onChange={(e) => setFee(Number(e.target.value))} />
        </label>
      </div>
      <label>
        {t('Payment', 'ငွေပေးချေမှု')}
        <select name="method">
          <option value="Cash on Delivery">COD</option>
          <option value="KPay">KBZPay</option>
          <option>WavePay</option>
          <option value="Bank Transfer">{t('Bank transfer', 'ဘဏ်လွှဲ')}</option>
        </select>
      </label>
      <label>
        {t('Notes', 'မှတ်ချက်')}
        <input name="notes" />
      </label>
      <div className="checkout-bar">
        <strong aria-live="polite">
          {t('Total', 'စုစုပေါင်း')} · {(subtotal - discount + deliveryFee).toLocaleString()} MMK
        </strong>
        <button
          className="primary"
          disabled={!lines.length || subtotal - discount + deliveryFee <= 0}
        >
          {t('Submit for approval', 'အတည်ပြုရန် တင်မည်')}
        </button>
      </div>
    </form>
  )
}
