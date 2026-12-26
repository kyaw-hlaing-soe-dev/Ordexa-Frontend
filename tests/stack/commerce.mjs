import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

assert.equal(process.env.ORDEXA_TEST_ENV, 'development')
const origin = new URL(process.env.ORDEXA_TEST_URL)
assert(origin.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(origin.hostname))
const business = process.env.ORDEXA_BUSINESS_ID
assert.match(business ?? '', /^[a-f0-9-]{36}$/i)
assert(process.env.ORDEXA_OWNER_STATE)
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ storageState: process.env.ORDEXA_OWNER_STATE })
  await page.goto(new URL('/onboarding', origin).href)
  await page.waitForURL(origin.origin + '/businesses/' + business + '/dashboard', {
    timeout: 60000,
  })
  const call = async (
    path,
    method = 'GET',
    body,
    expected = method === 'POST' ? 201 : 200,
    key = randomUUID(),
  ) => {
    const response = await page.evaluate(
      async ({ url, method, body, key }) => {
        const token = await window.Clerk.session.getToken()
        const result = await fetch(url, {
          method,
          headers: {
            Authorization: 'Bearer ' + token,
            'Content-Type': 'application/json',
            'Idempotency-Key': key,
          },
          body: JSON.stringify(body),
          redirect: 'error',
        })
        return { status: result.status, content: await result.text() }
      },
      { url: '/api/v1/businesses/' + business + '/' + path, method, body, key },
    )
    expect(response.status, method + ' ' + path).toBe(expected)
    console.log(method, path.split('/')[0], response.status)
    if (path.endsWith('.csv')) return response.content
    return JSON.parse(response.content).data
  }
  const sku = randomUUID().slice(0, 8)
  const customer = await call('customers', 'POST', { name: 'Fixture ' + sku, address: 'Yangon' })
  await call('customers/' + customer.id, 'PATCH', { version: customer.version, name: 'Updated ' + sku })
  assert((await call('customers/export.csv')).includes('Updated ' + sku))
  assert((await call('customers?q=' + sku)).items.some((c) => c.id === customer.id))
  await call('customers/' + customer.id, 'DELETE')
  await call('customers/' + customer.id, 'GET', undefined, 404)
  const product = { name: 'Fixture ' + sku, sku, stock: 1, reorder: 0, price: '25000' }
  await call('products', 'POST', product)
  const find = async () => (await call('products')).find((p) => p.sku === sku)
  const item = await find()
  await call('products/' + item.productId, 'PATCH', { version: customer.version, name: 'Updated ' + sku })
  await call('products/' + item.productId + '/variants', 'POST', {
    sku: sku + '-M',
    label: 'M',
    price: '26000',
    stock: 2,
    reorder: 1,
  })
  await call(
    'inventory/adjustments',
    'POST',
    { variantId: item.id, delta: 1, reason: 'Fixture receipt' },
    200,
  )
  expect((await find()).remaining).toBe(2)
  const body = {
    customerId: null,
    customerName: 'Fixture ' + sku,
    phone: '09' + String(parseInt(sku, 16)).padStart(9, '0').slice(-9),
    deliveryAddress: 'Yangon',
    discount: 0,
    deliveryFee: 0,
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'COD',
    items: [{ productId: item.id, quantity: 2 }],
  }
  const key = randomUUID()
  const create = () => call('orders', 'POST', body, 201, key)
  const order = await create()
  expect((await create()).id).toBe(order.id)
  await call('orders/' + order.id + '/confirm', 'POST', undefined, 200)
  expect((await find()).remaining).toBe(0)
  await call('orders/' + order.id + '/cancel', 'POST', undefined, 200)
  expect((await find()).remaining).toBe(2)
  console.log('Commerce checks passed', sku)
} finally {
  await browser.close()
}
