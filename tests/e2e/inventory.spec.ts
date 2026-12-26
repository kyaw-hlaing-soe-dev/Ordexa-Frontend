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
test('finds a product by SKU and records a stock receipt', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto('/businesses/demo/products')
  await page.getByRole('searchbox').fill('TEE-BK-M')
  const row = page.locator('tbody tr')
  await expect(row).toHaveCount(1)
  const stock = row.locator('td').nth(2)
  const before = Number(await stock.innerText())
  await row.getByRole('button', { name: 'Adjust stock TEE-BK-M' }).click()
  const form = page.getByRole('dialog')
  await form.getByLabel('Quantity').fill('12')
  await form.getByLabel('Reason').fill('Restock')
  await form.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(stock).toHaveText(String(before + 12))
})
test('creates a product and rejects a repeated SKU', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto('/businesses/demo/products')
  for (const sku of ['TEe-BK-M', 'NEW-001']) {
    if (sku === 'TEe-BK-M') {
      await page.getByRole('button', { name: 'Add product' }).click()
      await page.getByLabel('Product name').fill('Linen shirt')
      await page.getByPlaceholder('15000').fill('12000')
    }
    await page.getByPlaceholder('SKU-001').fill(sku)
    await page.locator('form button[type=submit]').click()
    if (sku === 'TEe-BK-M') await expect(page.getByRole('alert')).toContainText('already in use')
  }
  await expect(page.locator('tbody')).toContainText('NEW-001')
})
