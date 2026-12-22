import { expect, test } from '@playwright/test'
const path = '/businesses/demo/performance'
for (const lang of ['my', 'en']) {
  test('performance overview in ' + lang, async ({ page }, info) => {
    await page.addInitScript((language) => localStorage.setItem('landing-language', language), lang)
    await page.goto(path)
    await expect(
      page.getByText(
        lang === 'en'
          ? 'TikTok performance data is unavailable'
          : 'TikTok စွမ်းဆောင်ရည်အချက်အလက် မရရှိသေးပါ',
      ),
    ).toBeVisible()
    await expect(page.locator('main dd')).toHaveCount(0)
    await page.screenshot({ path: info.outputPath('disconnected.png') })
    await page.route(/performance-analytics\/index\.ts(\?.*)?$/, (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        body: "export {PerformancePage} from '/src/features/performance-analytics/tests/performance.fixture.tsx'",
      }),
    )
    await page.reload()
    await expect(page.getByText('2,100')).toBeVisible()
    await expect(page.locator('main .recharts-line-curve')).toHaveCount(1)
    for (const width of [320, 375, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await expect(page.locator('main h1')).toBeVisible()
      await page.screenshot({ path: info.outputPath(width + '.png'), fullPage: true })
      expect(await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
        true,
      )
    }
    await page.setViewportSize({ width: 375, height: 800 })
    const selectors = page.locator('main').getByRole('combobox')
    async function select(index: number, option: number) {
      await selectors.nth(index).click()
      await page.getByRole('option').nth(option).click()
    }
    await select(1, 3)
    await expect(page.locator('.recharts-line-curve')).toHaveCount(0)
    await select(2, 1)
    const rows = page.locator('main ol li button')
    await expect(rows).toHaveCount(5)
    await expect(rows.first()).toContainText('Cotton Shirt 1')
    await rows.first().click()
    const drawer = page.getByRole('dialog')
    await expect(drawer).toBeVisible()
    await expect(drawer.getByRole('link')).toHaveCount(0)
    expect((await drawer.boundingBox())?.y).toBe(0)
    await page.keyboard.press('Escape')
    await expect(rows.first()).toBeFocused()
    await page.locator('main button[aria-expanded]:not([role="combobox"])').last().click()
    await expect(rows).toHaveCount(6)
    await select(0, 1)
    await expect(page).toHaveURL(/metric=shares&sort=likes&period=today/)
    await expect(rows).toHaveCount(0)
    await select(0, 2)
    await expect(page.getByRole('status')).toBeVisible()
    await select(0, 3)
    await page.getByRole('alert').getByRole('button').click()
    await expect(rows).toHaveCount(5)
  })
}
