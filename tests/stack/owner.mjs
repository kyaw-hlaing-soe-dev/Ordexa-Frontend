import { verifyOrder } from './order.mjs'
import { chromium, expect as baseExpect } from '@playwright/test'

import { randomUUID } from 'node:crypto'
const live = process.env.ORDEXA_TEST_URL
const local = !live && Boolean(process.env.ORDEXA_STACK_API)
if (
  !local &&
  (!live || !process.env.ORDEXA_OWNER_STATE || process.env.ORDEXA_TEST_ENV !== 'development')
)
  throw Error('Provide a development URL, test environment and Clerk owner state')
const expect = baseExpect.configure({ timeout: local ? 5000 : 25000 })
const base = live || 'http://127.0.0.1:5195'
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ storageState: process.env.ORDEXA_OWNER_STATE })
page.setDefaultTimeout(local ? 8000 : 25000)
const errors = []
const reads = new Set()
page.on('response', (r) => {
  if (new URL(r.url()).pathname.startsWith('/api/v1/')) {
    if (r.ok() && r.request().method() === 'GET') reads.add(new URL(r.url()).pathname)
    if (!r.ok() && r.status() !== 304) errors.push(r.status())
  }
})
page.on('pageerror', (err) => errors.push(err.message))
await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
try {
  if (local)
    await page.addInitScript(
      (identity) => {
        window.testIdentity = identity
      },
      { userId: 'owner', orgId: process.env.ORDEXA_ORG, token: process.env.ORDEXA_OWNER_TOKEN },
    )
  await page.goto(base + '/onboarding')
  await page.waitForURL(/\/businesses\/[^/]+\/dashboard/)
  const prefix = page.url().replace(/dashboard$/, '')
  await expect(page.locator('main h1')).toBeVisible()
  const sku = randomUUID().slice(0, 8)
  for (const [kind, fields] of Object.entries({
    products: { name: 'တီရှပ် ' + sku, sku, label: 'M', price: '25000', stock: '10', reorder: '2' },
    customers: {
      name: 'Customer ' + sku,
      phone: '09' + Number.parseInt(sku, 16).toString().padStart(10, '0').slice(-9),
      address: 'Yangon',
    },
  })) {
    await page.goto(prefix + kind)
    if (kind === 'products') {
      await page.getByRole('button', { name: 'Add product', exact: true }).click()
      const dialog = page.getByRole('dialog')
      await dialog.getByLabel('Product name').fill(fields.name)
      await dialog.getByLabel('SKU').fill(sku)
      await dialog.getByLabel('Price (MMK)').fill(fields.price)
      await dialog.getByLabel('Opening stock').fill(fields.stock)
    } else {
      await page.getByRole('button', { name: 'Add new' }).click()
      for (const [name, value] of Object.entries(fields))
        await page.locator('form input[name=' + name + ']').fill(value)
    }
    const saved = page.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        new URL(r.url()).pathname.endsWith(kind === 'products' ? '/products/batch' : '/customers'),
    )
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    expect((await saved).status()).toBe(201)
    const reloaded = page.waitForResponse(
      (r) =>
        r.request().method() === 'GET' &&
        new URL(r.url()).pathname === '/api/v1' + new URL(prefix).pathname + kind,
    )
    await page.reload()
    expect((await reloaded).ok()).toBe(true)
    await expect(
      page.getByText(fields.name, { exact: false }).filter({ visible: true }).first(),
    ).toBeVisible()
  }
  await verifyOrder(page, prefix, sku)
  for (const name of [
    'dashboard',
    'orders',
    'sales-overview',
    'members',
    'profile',
    'sales-assistant',
  ]) {
    await page.goto(prefix + name)
    await page.waitForLoadState('networkidle')
    await expect(page.locator('main')).toBeVisible()
    expect(await page.getByRole('alert').allTextContents()).toEqual([])
  }
  if (local) {
    await expect(page.getByRole('heading', { name: 'Telegram Bot', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Get pairing code' }).click()
    await expect(page.locator('main code')).toHaveText(/^\/pair [a-f0-9]{24}$/)
    await page.goto(prefix + 'sales-overview')
    await page.getByRole('button', { name: 'Bar chart' }).click()
    await expect(page.locator('.recharts-bar')).toBeVisible()
    await page.getByRole('button', { name: 'Line chart' }).click()
    await expect(page.locator('.recharts-area')).toBeVisible()
  }
  const scope = '/api/v1' + new URL(prefix).pathname
  for (const path of [
    'products',
    'customers',
    'dashboard',
    'orders',
    'members',
    'profile',
    'sales-overview',
    'sales-assistant/configuration',
  ]) {
    expect(reads.has(scope + path), 'Missing authenticated read for ' + path).toBe(true)
  }
  for (const width of [375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    await page.goto(prefix + 'dashboard')
    await page.waitForLoadState('networkidle')
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      'Dashboard width ' + width,
    ).toBe(true)
  }
  if (local || process.env.ORDEXA_STAFF_STATE) {
    const staff = await browser.newPage({ storageState: process.env.ORDEXA_STAFF_STATE })
    staff.setDefaultTimeout(local ? 8000 : 25000)
    const deniedReads = []
    staff.on('request', (request) => {
      if (request.method() === 'GET' && new URL(request.url()).pathname === scope + 'orders')
        deniedReads.push('orders')
    })
    await staff.addInitScript(
      (identity) => {
        localStorage.setItem('landing-language', 'en')
        if (identity) window.testIdentity = identity
      },
      local
        ? { userId: 'staff', orgId: process.env.ORDEXA_ORG, token: process.env.ORDEXA_STAFF_TOKEN }
        : null,
    )
    await staff.goto(prefix + 'orders')
    await staff.getByRole('button', { name: 'New order' }).click()
    await expect(staff.getByLabel('Customer name')).toBeVisible()
    expect(deniedReads).toEqual([])
    await staff.goto(prefix + 'products')
    await expect(
      staff
        .getByText(new RegExp('တီရှပ် ' + sku))
        .filter({ visible: true })
        .first(),
    ).toBeVisible()
    await expect(
      staff.getByRole('button', { name: /Add new|Add product|Adjust stock/ }),
    ).toHaveCount(0)
    await staff.goto(prefix + 'members')
    await staff.waitForURL(prefix + 'dashboard')
    await expect(staff.locator('a[href$="/members"]')).toHaveCount(0)
  }
  if (local || process.env.ORDEXA_ADMIN_STATE) {
    const admin = await browser.newPage({ storageState: process.env.ORDEXA_ADMIN_STATE })
    admin.setDefaultTimeout(local ? 8000 : 25000)
    await admin.addInitScript(
      (token) => {
        localStorage.setItem('landing-language', 'en')
        if (token) window.testIdentity = { userId: 'admin', orgId: null, token }
      },
      local ? process.env.ORDEXA_ADMIN_TOKEN : null,
    )
    admin.on('pageerror', (err) => errors.push(err.message))
    await admin.goto(base + '/admin')
    await admin.waitForLoadState('networkidle')
    expect(await admin.getByRole('alert').allTextContents()).toEqual([])
    await expect(admin.getByRole('link', { name: 'Businesses', exact: true })).toBeVisible()
    await admin.getByRole('link', { name: 'Businesses', exact: true }).click()
    await expect(admin.getByRole('table').first()).toBeVisible()
  }
  expect(errors).toEqual([])
  console.log('Browser checks passed', sku)
} finally {
  await browser.close()
}
