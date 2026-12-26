import { expect, test } from '@playwright/test'

for (const lang of ['my', 'en']) {
  test('Orders workspace in ' + lang, async ({ page }, info) => {
    await page.addInitScript((language) => localStorage.setItem('landing-language', language), lang)
    // The newest sample is one hour old and falls outside Today just after midnight.
    await page.clock.setFixedTime(new Date(2026, 11, 15, 12))
    await page.goto('/businesses/demo/orders')
    await expect(page.locator('main dd')).toHaveCount(4)
    await expect(page.getByText('ORD-2026-1001', { exact: true }).first()).toBeAttached()
    await page.locator('body').evaluate((body) => body.ownerDocument.fonts.ready)
    for (const width of [360, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 850 })
      await expect(page.locator('main h1')).toHaveCount(1)
      if (width === 360) {
        const toggle = page.getByRole('button', {
          name: lang === 'my' ? 'စစ်ထုတ်ရန်' : 'Filters',
          exact: true,
        })
        await toggle.click()
        await expect(page.getByRole('combobox')).toHaveCount(5)
        await toggle.click()
        await expect(page.getByRole('combobox')).toHaveCount(2)
      }
      await page.screenshot({ path: info.outputPath('orders-' + width + '.png') })
      expect(
        await page.locator('html').evaluate((root) => root.scrollWidth <= root.clientWidth),
      ).toBe(true)
    }
    if (lang === 'my') return
    await page.getByRole('combobox', { name: 'Date range filter' }).click()
    await page.getByRole('option', { name: 'All', exact: true }).click()
    await expect(page).toHaveURL(/date=all/)
    await page.getByRole('searchbox').fill('1001')
    await page.getByRole('button', { name: 'View details ORD-2026-1001' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('searchbox')).toHaveValue('1001')
    await page.getByRole('combobox', { name: 'Export orders' }).click()
    const download = page.waitForEvent('download')
    await page.getByRole('option', { name: 'Filtered CSV' }).click()
    expect((await download).suggestedFilename()).toMatch(/\.csv$/)
    await page.getByRole('button', { name: 'Clear Filters' }).first().click()
    await expect(page.getByRole('searchbox')).toHaveValue('')
    await page.getByRole('button', { name: 'Create Manual Order' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
  })
}
