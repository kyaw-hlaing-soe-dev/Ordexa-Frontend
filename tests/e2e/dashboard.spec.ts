import { expect, test } from '@playwright/test'

for (const lang of ['my', 'en']) {
  test('responsive shop dashboard in ' + lang, async ({ page }, info) => {
    await page.addInitScript((language) => localStorage.setItem('landing-language', language), lang)
    await page.goto('/businesses/demo/dashboard')
    await expect(page.getByText(/Demo data|နမူနာအချက်အလက်|1,250,000 MMK|#1028/)).toHaveCount(0)
    await expect(page.locator('main dd')).toHaveCount(3)
    await expect(page.locator('main h2')).toHaveCount(3)
    await expect(
      page.getByText(
        lang === 'my' ? 'Order အချက်အလက်တွေ မချိတ်ဆက်ရသေးပါ။' : 'Order data isn’t connected yet.',
      ),
    ).toBeVisible()
    const week = lang === 'my' ? 'နောက်ဆုံး ၇ ရက်' : 'Last 7 days'
    await page.locator('body').evaluate((body) => body.ownerDocument.fonts.ready)
    for (const width of [375, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await expect(page.locator('main h1')).toHaveCount(1)
      await page.locator('main h1').scrollIntoViewIfNeeded()
      await page.screenshot({
        path: info.outputPath('dashboard-' + width + '.png'),
        fullPage: true,
      })
      expect(
        await page.locator('html').evaluate((root) => root.scrollWidth <= root.clientWidth),
      ).toBe(true)
    }
    const period = page.getByRole('combobox')
    await period.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('option').first()).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('option').nth(1)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(period).toHaveText(week)
    await expect(page).toHaveURL(/period=week/)
    await page.reload()
    await expect(period).toHaveText(week)
    await period.click()
    await page.getByRole('option', { name: lang === 'my' ? 'ယခုလ' : 'This month' }).click()
    await expect(page).toHaveURL(/period=month/)
    await page.goBack()
    await expect(period).toHaveText(week)
    await expect(page.getByText('#1028')).toHaveCount(0)
  })
}

test('blocks other businesses and keeps dashboard cards off placeholder pages', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto('/businesses/another-business/dashboard')
  await expect(
    page.getByRole('heading', { name: /^(Page unavailable|Sign in to Ordexa)$/ }),
  ).toBeVisible({ timeout: 20000 })
  await expect(page.getByRole('heading', { name: 'Recent orders' })).toHaveCount(0)
  await page.goto('/businesses/demo/orders')
  await expect(page.getByRole('heading', { name: 'Orders', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Recent orders' })).toHaveCount(0)
})

test('mobile menu returns focus and preserves the period', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 750 })
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto('/businesses/demo/dashboard?period=unknown&source=demo')
  const period = page.getByRole('combobox')
  const week = 'Last 7 days'
  await expect(period).toHaveText('Today')
  await page.getByRole('combobox').click()
  await page.getByRole('option', { name: 'Last 7 days' }).click()
  const menu = page.getByRole('button', { name: 'Workspace navigation' })
  await menu.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(period).toHaveText(week)
  await page.getByRole('combobox').click()
  await page.getByRole('option', { name: 'Today' }).click()
  await expect(page).toHaveURL(/dashboard\?source=demo$/)
})

for (const lang of ['en', 'my']) {
  test('matching workspace headers in ' + lang, async ({ page }, info) => {
    await page.addInitScript((language) => localStorage.setItem('landing-language', language), lang)
    const widths = [320, 375, 768, 1280]
    async function measure(module: string) {
      await page.goto('/businesses/demo/' + module)
      const title = page.locator('main h1')
      await expect(title).toBeVisible()
      await page.locator('body').evaluate((body) => body.ownerDocument.fonts.ready)
      const layouts = []
      for (const width of widths) {
        await page.setViewportSize({ width, height: 820 })
        const bar = page
          .locator('main [role="group"]')
          .filter({ has: page.locator('h1') })
          .first()
        await expect(bar).toBeVisible()
        const menu = bar.locator('button[aria-haspopup="dialog"]')
        if (width < 768) await expect(menu).toBeVisible()
        else await expect(menu).toBeHidden()
        await bar.screenshot({ path: info.outputPath(module + '-' + width + '.png') })
        const heading = await title.boundingBox()
        layouts.push({
          bar: await bar.boundingBox(),
          left: heading?.x,
          top: heading?.y,
          height: heading?.height,
          menu: await menu.boundingBox(),
        })
      }
      return layouts
    }
    const dashboard = await measure('dashboard')
    expect(await measure('marketing-analyst')).toEqual(dashboard)
  })
}
