import { expect, test } from '@playwright/test'

for (const lang of ['en', 'my']) {
  test('inventory layout ' + lang, async ({ page }) => {
    await page.addInitScript((lang) => localStorage.setItem('landing-language', lang), lang)
    await page.goto('/businesses/demo/inventory')
    await expect(page.getByRole('searchbox')).toBeVisible()
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 850 })
      await expect(page.locator('main table')).toBeVisible({ visible: width === 1280 })
      expect(await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
        true,
      )
    }
  })
}
test('scan a product, receive a box and return a sale', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto('/businesses/demo/products')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  const submit = () => page.locator('form button[type=submit]').click()
  await page.getByRole('searchbox').fill('100001')
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await click('Details TEE-BK-M')
  await expect(page.getByRole('img', { name: '100001' })).toBeVisible()
  await page.keyboard.press('Escape')
  await click('Purchase orders')
  await click('Create purchase order')
  await page.getByLabel('Quantity').fill('1')
  await page.getByRole('combobox', { name: 'Unit of measure' }).click()
  await page.getByRole('option', { name: 'Box', exact: true }).click()
  await submit()
  await click('Receive stock')
  await page.getByLabel('Batch / lot').fill('PO-A')
  await submit()
  await expect(page.getByText('Received 12 / 12')).toBeVisible()
  await click('Sales')
  await click('Mark packed')
  await click('Complete sale')
  await click('Authorize return')
  await page.getByLabel('Reason').fill('Wrong size')
  await submit()
  await click('Returns · 1')
  await click('Restock')
  await expect(page.getByText('Restocked', { exact: true })).toBeVisible()
  await click('Inventory')
  await expect(page.locator('tbody tr td').nth(2)).toHaveText('62')
})
test('creates a product and rejects a repeated SKU', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto('/businesses/demo/products')
  for (const sku of ['TEe-BK-M', 'NEW-001']) {
    if (sku === 'TEe-BK-M') {
      await page.getByRole('button', { name: 'Add product' }).click()
      await page.getByLabel('Product name').fill('Linen shirt')
      await page.locator('#category').fill('Apparel')
      await page.getByRole('button', { name: 'Generate barcode' }).click()
    }
    await page.locator('#sku').fill(sku)
    await page.locator('form button[type=submit]').click()
    if (sku === 'TEe-BK-M') await expect(page.getByRole('alert')).toContainText('already in use')
  }
  await expect(page.locator('tbody')).toContainText('NEW-001')
})
