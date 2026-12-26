import { chromium, expect } from '@playwright/test'
import assert from 'node:assert/strict'
assert(process.env.ORDEXA_STACK_API)
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(10000)
  await page.addInitScript(
    (identity) => {
      window.testIdentity = identity
      if (!localStorage.getItem('landing-language')) localStorage.setItem('landing-language', 'en')
    },
    { userId: 'owner', orgId: process.env.ORDEXA_ORG, token: process.env.ORDEXA_OWNER_TOKEN },
  )
  await page.goto('http://127.0.0.1:5195/onboarding')
  await page.waitForURL(/\/dashboard$/)
  const prefix = page.url().replace(/dashboard$/, '')
  const { verifyOrder } = await import('./order.mjs')
  const res = await page.request.post(
    new URL('/api/v1' + new URL(prefix).pathname + 'products', prefix).href,
    {
      headers: {
        Authorization: 'Bearer ' + process.env.ORDEXA_OWNER_TOKEN,
        'Idempotency-Key': crypto.randomUUID(),
      },
      data: { name: 'Cotton shirt', sku: 'WEB123', price: '25000', stock: 10, reorder: 2 },
    },
  )
  expect(res.status()).toBe(201)
  await verifyOrder(page, prefix, 'WEB123')
  await page.goto(prefix + 'orders')
  await page.getByRole('button', { name: /Customer WEB123/ }).click()
  await page.screenshot({ path: '/private/tmp/orders-wide.png' })
  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByRole('button', { name: 'New order' }).click()
  await page.getByLabel('Customer name').waitFor()
  await page.screenshot({ path: '/private/tmp/orders-phone.png' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
} finally {
  await browser.close()
}
