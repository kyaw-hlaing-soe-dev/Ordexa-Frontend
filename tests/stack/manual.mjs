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
  await expect(page.locator('aside').getByTestId('shop-switcher')).toBeVisible()
  await expect(page.locator('aside').getByTestId('clerk-account')).toBeVisible()
  await expect(
    page.locator('body').getByTestId('clerk-account').filter({ visible: true }),
  ).toHaveCount(1)
  await expect(page.locator('main h1')).toHaveCount(1)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Workspace navigation' }).click()
  await expect(page.getByRole('dialog').getByTestId('clerk-account')).toBeVisible()
  await expect(page.getByRole('dialog').getByTestId('shop-switcher')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 1280, height: 900 })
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
  const staff = await browser.newPage({ viewport: { width: 375, height: 812 } })
  staff.setDefaultTimeout(10000)
  await staff.addInitScript(
    (identity) => {
      window.testIdentity = identity
      localStorage.setItem('landing-language', 'en')
    },
    { userId: 'staff', orgId: process.env.ORDEXA_ORG, token: process.env.ORDEXA_STAFF_TOKEN },
  )
  await staff.goto(prefix + 'orders')
  await staff.getByRole('button', { name: 'New order' }).click()
  await staff.getByLabel('Customer name').fill('Payment test')
  await staff.getByLabel(/^Phone/).fill('090000002')
  await staff.getByLabel(/^Delivery address/).fill('Yangon')
  await staff.getByRole('button', { name: /WEB123/ }).click()
  await staff.getByRole('combobox', { name: 'Payment' }).selectOption('WavePay')
  await staff.getByRole('button', { name: 'Submit for approval' }).click()
  await staff.getByLabel('Transaction ID').fill('WEB001')
  await staff.getByLabel('Actual amount').fill('25000')
  await staff
    .getByLabel('Screenshot')
    .setInputFiles({ name: 'sample.png', mimeType: 'image/png', buffer: await staff.screenshot() })
  await staff.getByRole('button', { name: 'Submit evidence' }).click()
  await expect(staff.locator('.manual-orders fieldset').first()).toContainText('Check transfer')
  await expect(staff.getByText('Verify transfer')).toHaveCount(0)
  await page.reload()
  await page.getByRole('button', { name: /Payment test/ }).click()
  await page.getByRole('button', { name: 'View screenshot' }).click()
  await page.getByLabel(/Receiving account/).fill('Test')
  await page.getByLabel('Actual amount').fill('25000')
  await page.getByRole('button', { name: 'Verify transfer' }).click()
  await expect(page.getByRole('button', { name: 'Confirm and deduct stock' })).toBeVisible()
  await page.evaluate(() => localStorage.setItem('landing-language', 'my'))
  await page.reload()
  await page
    .locator('.manual-orders button[aria-pressed]')
    .filter({ hasText: 'Payment test' })
    .first()
    .waitFor()
  await page.screenshot({ path: '/private/tmp/orders-my.png' })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await staff.goto(prefix + 'sales-overview')
  await staff.waitForURL(/dashboard$/)
  for (const lang of ['my', 'en']) {
    await page.evaluate((value) => localStorage.setItem('landing-language', value), lang)
    await page.goto(prefix + 'sales-overview')
    await expect(page.locator('main dd').first()).toHaveText('75,000 MMK')
    await expect(page.locator('main')).toContainText('Cotton shirt')
    if (lang === 'en') {
      const metric = page.getByLabel('Chart metric')
      await metric.selectOption('orders')
      await expect(page.getByRole('img', { name: 'Delivered orders' })).toBeVisible()
      await metric.selectOption('sales')
      for (const interval of ['Weekly', 'Monthly', 'Daily']) {
        await page.getByRole('button', { name: interval, exact: true }).click()
        await expect(page.getByRole('button', { name: interval, exact: true })).toHaveAttribute(
          'aria-pressed',
          'true',
        )
      }
    }
    for (const width of [360, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 960 })
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(350)
      await page.screenshot({ path: '/private/tmp/sales-' + lang + width + '.png' })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
    }
  }
  for (const name of ['CSV', 'Excel']) {
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name, exact: true }).click()
    const file = await download
    expect(await file.failure()).toBeNull()
    await file.saveAs('/private/tmp/sales-check-' + name)
  }
  const search = page.locator('main input[type=search]')
  await search.fill('no-matching-order')
  await search.press('Enter')
  await expect(page.getByText('No deliveries match these filters.')).toBeVisible()
  await page.getByRole('button', { name: /Clear ·/ }).click()
  await expect(page.locator('main dd').first()).toHaveText('75,000 MMK')
  await page.route('**/sales-overview?*', (route) => route.fulfill({ status: 503, json: {} }), {
    times: 1,
  })
  await page.getByRole('button', { name: 'Refresh', exact: true }).click()
  await expect(page.getByRole('button', { name: 'CSV', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Retry', exact: true }).click()
  await expect(page.locator('main dd').first()).toHaveText('75,000 MMK')
  await page.getByRole('table').last().getByRole('link').first().click()
  await expect(page.locator('.manual-orders fieldset').first()).toBeVisible()
  const { verifyCustomers } = await import('./customer.mjs')
  await verifyCustomers(page, staff, prefix)
  await staff.goto(prefix + 'orders')
  const inbox = staff.getByRole('button', { name: /Telegram Inbox/ })
  await expect(inbox).toHaveAttribute('aria-expanded', 'true')
  await expect(staff.getByText('Drafts & pairing (1)')).toBeVisible()
  await staff.getByRole('button', { name: 'Review', exact: true }).click()
  await expect(staff.getByLabel('Customer name')).toHaveValue('Telegram buyer')
  await expect(staff.getByLabel(/^Phone/)).toHaveValue('09112233445')
  await expect(staff.getByLabel(/^Delivery address/)).toHaveValue('Yangon')
  await expect(staff.locator('form strong[aria-live]')).toContainText('50,000')
  await staff.getByRole('checkbox', { name: /Keep 1/ }).check()
  await staff.getByRole('checkbox', { name: /I checked/ }).check()
  await staff.getByRole('button', { name: 'Submit for approval' }).click()
  await expect(staff.locator('.manual-orders fieldset').first()).toContainText('Telegram buyer')
  await inbox.click()
  await expect(staff.getByText('Drafts & pairing (0)')).toBeVisible()
  if (process.env.ORDEXA_VISUAL_QA) {
    for (const lang of ['en', 'my']) {
      await page.evaluate((value) => localStorage.setItem('landing-language', value), lang)
      for (const route of [
        'dashboard',
        'profile',
        'settings',
        'products',
        'members',
        'sales-assistant',
        'orders',
        'customers',
      ]) {
        await page.goto(prefix + route)
        await expect(page).toHaveURL(prefix + route)
        await page.locator('main h1').first().waitFor()
        await page.waitForTimeout(450)
        await expect(page.locator('main h1')).toHaveCount(1)
        for (const width of [360, 390, 768, 1024, 1280, 1440, 1920]) {
          await page.setViewportSize({ width, height: 920 })
          await page.evaluate(() => document.fonts.ready)
          await page.waitForTimeout(100)
          if ([360, 1280].includes(width))
            await page.screenshot({ path: '/private/tmp/' + route + '-' + lang + width + '.png' })
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            route + lang + width,
          ).toBe(true)
        }
      }
    }
  }
} finally {
  await browser.close()
}
