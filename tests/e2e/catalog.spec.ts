import { test, expect } from '@playwright/test'

for (const lang of ['en', 'my']) {
  test('catalog layout and keyboard navigation ' + lang, async ({ page }, info) => {
    await page.addInitScript((language) => localStorage.setItem('landing-language', language), lang)
    await page.goto('/businesses/demo/products')
    await expect(page.getByRole('searchbox')).toBeVisible()
    for (const width of [1440, 1280, 768, 375]) {
      await page.setViewportSize({ width, height: 900 })
      await expect(
        page.getByText('TEE-BK-M', { exact: false }).filter({ visible: true }).first(),
      ).toBeVisible()
      expect(await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
        true,
      )
      await page.screenshot({
        path: info.outputPath('inventory-' + width + '.png'),
        animations: 'disabled',
      })
    }
    const add = page.getByRole('button', {
      name: lang === 'my' ? 'ပစ္စည်းထည့်ရန်' : 'Add product',
      exact: true,
    })
    await add.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
    await page.screenshot({ path: info.outputPath('create.png') })
    await page.keyboard.press('Escape')
    await expect(add).toBeFocused()
  })
}
test('custom variants, duplicate recovery and stock adjustment', async ({ page }, info) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto('/businesses/demo/products')
  const click = async (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('Add product')
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Product name').fill('Linen shirt')
  await click('Add option')
  await dialog.getByPlaceholder('Option name, e.g. Color').fill('Fit')
  await click('Add variant')
  for (const [i, fit] of ['Slim', 'Regular'].entries()) {
    const group = dialog.locator('fieldset').nth(i)
    await group.getByLabel('Fit').fill(fit)
    await group.getByLabel('SKU').fill('LIN-1')
    await group.getByLabel('Price (MMK)').fill('12000')
    await group.getByLabel('Opening stock').fill('5')
  }
  await click('Save')
  await expect(dialog.getByRole('alert')).toContainText('already in use')
  await expect(dialog.locator('[aria-invalid=true]')).toHaveCount(2)
  await dialog.getByLabel('SKU').last().fill('LIN-2')
  await page.screenshot({ path: info.outputPath('variants.png') })
  await click('Save')
  await expect(dialog).toBeHidden()
  await page.getByRole('searchbox').fill('LIN-')
  await expect(page.locator('tbody tr')).toHaveCount(2)
  await click('Adjust stock LIN-1')
  await click('Remove stock')
  await dialog.getByLabel('Quantity').fill('2')
  await expect(dialog).toContainText('5 → 3')
  await dialog.getByLabel('Reason').fill('Damaged')
  await click('Save')
  await expect(dialog).toBeHidden()
  await expect(page.locator('tbody tr').first().getByText('3', { exact: true })).toBeVisible()
  await click('Details LIN-1')
  await dialog.getByText('Recent stock changes').click()
  await expect(dialog.getByText('Damaged', { exact: false }).first()).toBeVisible()
  await expect(dialog.getByText('-2', { exact: true })).toHaveCount(1)
  await page.keyboard.press('Escape')
  await click('Details LIN-2')
  await expect(dialog.getByText('5', { exact: true }).first()).toBeVisible()
  await expect(dialog).toContainText('12,000 MMK')
})

test('a warehouse alert is independent of the shop total', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto('/businesses/demo/products')
  await page.getByRole('button', { name: 'Add product', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Product name').fill('Green tea')
  await dialog.getByLabel('SKU').fill('TEA-123')
  await dialog.getByLabel('Price (MMK)').fill('2500')
  await dialog.getByLabel('Opening stock').fill('22')
  await dialog.getByText('Location alerts').click()
  await dialog.getByLabel('Mandalay', { exact: true }).fill('5')
  await dialog.getByRole('button', { name: 'Save', exact: true }).click()
  const row = page.locator('tbody tr').filter({ hasText: 'TEA-123' })
  await expect(row).toContainText('Mandalay · Low stock (0)')
  await expect(row).toContainText('Stock OK')
  await page.getByRole('button', { name: /Out of stock/ }).click()
  await expect(row).toHaveCount(0)
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(row).toHaveCount(1)
})
