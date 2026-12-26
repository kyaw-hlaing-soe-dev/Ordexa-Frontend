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
  const url = page.url().replace(/dashboard$/, 'products')
  await page.goto(url)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const dialog = page.getByRole('dialog')
  await button('Add product').click()
  await dialog.getByLabel('Product name').fill('Linen')
  await button('Add option').click()
  await dialog.getByPlaceholder('Option name, e.g. Color').fill('Fit')
  await button('Add variant').click()
  for (const [i, fit] of ['Slim', 'Regular'].entries()) {
    const row = dialog.locator('fieldset').nth(i)
    await row.getByLabel('Fit').fill(fit)
    await row.getByLabel('SKU').fill('LIN-' + i)
    await row.getByLabel('Price (MMK)').fill('12000')
    await row.getByLabel('Opening stock').fill('5')
  }
  await button('Save').click()
  await expect(dialog).toBeHidden()
  await page.reload()
  await expect(page.locator('tbody')).toContainText('LIN-1')
  await page.setViewportSize({ width: 375, height: 812 })
  await button('Import file').click()
  await dialog.locator('input[type=file]').setInputFiles({
    name: 'stock.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(
      'group,name,sku,price,quantity,warehouse,Fit\nlinen,Linen,LIN-0,12000,15,,Slim',
    ),
  })
  const choice = dialog.getByRole('combobox')
  await expect(choice).toHaveValue('skip')
  await choice.selectOption('replace')
  await button('Review · 1').click()
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await button('Confirm import · 1').click()
  await expect(dialog).toBeHidden()
  await button('Stock count').click()
  await button('Start or resume count').click()
  await dialog.getByLabel('Counted LIN-0').fill('12')
  await expect(dialog.getByText('-3', { exact: true })).toBeVisible()
  await button('Save draft').click()
  await expect(dialog.getByText('Draft saved')).toBeVisible()
  await page.reload()
  await button('Stock count').click()
  await button('Start or resume count').click()
  await expect(dialog.getByLabel('Counted LIN-0')).toHaveValue('12')
  await button('Review').click()
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await button('Confirm count').click()
  await expect(dialog).toBeHidden()
  await page.setViewportSize({ width: 1300, height: 900 })
  await page.reload()
  await expect(
    page.locator('tbody tr').filter({ hasText: 'LIN-0' }).locator('td').nth(2),
  ).toHaveText('12')
  await page.evaluate(() => localStorage.setItem('landing-language', 'my'))
  await page.reload()
  await button('ပစ္စည်းရေတွက်ရန်').click()
  await page.setViewportSize({ width: 375, height: 812 })
  await button('စတင်ရန် သို့မဟုတ် ဆက်ရေတွက်ရန်').click()
  await expect(dialog.locator('input[type=number]').first()).toBeVisible()
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  console.log('Pilot browser/API/DB checks passed')
} finally {
  await browser.close()
}
