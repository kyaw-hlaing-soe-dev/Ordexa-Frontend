import { expect, test, type Locator } from '@playwright/test'

// Check rendered foreground and nearest solid background, including inherited tokens.
async function contrast(
  locator: Locator,
  pseudo?: string,
  property: 'color' | 'borderTopColor' | 'outlineColor' = 'color',
) {
  return locator.evaluate(
    (element, { pseudo, property }) => {
      const browser = element.ownerDocument.defaultView
      if (!browser) throw new Error('Expected an attached browser document')
      const luminance = (color: string) => {
        const linear = (color.match(/\d+/g) ?? []).slice(0, 3).map((value) => {
          const channel = Number(value) / 255
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
      }
      const text = luminance(browser.getComputedStyle(element, pseudo)[property])
      let node = element
      while (
        node.parentElement &&
        browser.getComputedStyle(node).backgroundColor === 'rgba(0, 0, 0, 0)'
      ) {
        node = node.parentElement
      }
      const background = luminance(browser.getComputedStyle(node).backgroundColor)
      return (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05)
    },
    { pseudo, property },
  )
}

for (const lang of ['en', 'my']) {
  test('dashboard labels have strong contrast in ' + lang, async ({ page }, testInfo) => {
    await page.addInitScript((language) => localStorage.setItem('landing-language', language), lang)
    await page.goto('/businesses/demo/dashboard')
    const sidebar = page.getByRole('complementary')
    await sidebar.hover()
    const section = sidebar.locator('h2').first()
    await expect(section).toHaveCSS('opacity', '1')
    await expect(sidebar).toHaveCSS('width', '272px')
    const groups =
      lang === 'en'
        ? ['Overview', 'Sales & Operations', 'Management']
        : ['အနှစ်ချုပ်', 'အရောင်းနှင့် လုပ်ငန်းများ', 'စီမံခန့်ခွဲရေး']
    for (const name of groups) {
      await expect(sidebar.getByRole('heading', { name, exact: true })).toHaveCSS(
        'font-weight',
        '600',
      )
    }
    await expect(
      sidebar.getByRole('heading', {
        name: lang === 'en' ? 'Marketing' : 'စျေးကွက်ရှာဖွေရေး',
        exact: true,
      }),
    ).toHaveCount(0)
    await expect(
      sidebar.getByText(lang === 'en' ? 'Sales & Marketing Workspace' : 'အရောင်းနှင့် စျေးကွက်ရှာဖွေရေး', {
        exact: true,
      }),
    ).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    expect(await contrast(section)).toBeGreaterThanOrEqual(7)
    expect(await contrast(sidebar.locator('[aria-current="page"]'))).toBeGreaterThanOrEqual(7)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-weight', '700')
    await sidebar.screenshot({ path: testInfo.outputPath('sidebar.png') })
  })
}

for (const lang of ['my', 'en']) {
  test('sales cards, controls and shared tables in ' + lang, async ({ page }) => {
    await page.addInitScript((language) => localStorage.setItem('landing-language', language), lang)
    await page.goto(
      '/businesses/demo/sales-overview?salesRange=custom&salesFrom=2026-12-01&salesTo=2026-12-31&transactionsRange=custom&transactionsFrom=2026-12-01&transactionsTo=2026-12-31',
    )
    await page.locator('main dd').first().waitFor()
    for (const selector of ['main dt', 'main dd', 'main th', 'main td']) {
      const cell = page.locator(selector).first()
      await expect(cell).toBeVisible()
      expect(await contrast(cell)).toBeGreaterThanOrEqual(4.5)
    }
    const control = page.locator('main input').first()
    expect(await contrast(control, undefined, 'borderTopColor')).toBeGreaterThanOrEqual(3)
    await page.keyboard.press('Tab')
    for (const width of [360, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 850 })
      await expect
        .poll(() => page.locator('html').evaluate((el) => el.scrollWidth - el.clientWidth))
        .toBeLessThanOrEqual(0)
    }
  })
}

for (const language of ['my', 'en']) {
  test('workspace surfaces fit narrow and wide layouts in ' + language, async ({ page }) => {
    test.setTimeout(90000)
    await page.addInitScript((lang) => localStorage.setItem('landing-language', lang), language)
    for (const route of [
      'dashboard',
      'orders',
      'products',
      'customers',
      'sales-assistant',
      'sales-overview',
      'profile',
      'members',
      'settings',
      'payments',
      'expenses',
      'reports',
      'subscription',
    ]) {
      await page.goto('/businesses/demo/' + route)
      await expect(page.locator('main h1').first()).toBeVisible()
      for (const width of [1920, 1440, 1280, 1024, 768, 640, 390, 360]) {
        await page.setViewportSize({ width, height: 850 })
        await expect.soft
          .poll(() => page.locator('html').evaluate((el) => el.scrollWidth - el.clientWidth), {
            message: route + ' at ' + width,
            timeout: 1800,
          })
          .toBeLessThanOrEqual(0)
      }
    }
  })
}

test('seller shortcuts, sidebar preferences and rolling sales comparisons', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/businesses/demo/dashboard')
  const toggle = page.getByRole('button', { name: 'Toggle sidebar' })
  await toggle.click()
  await page.reload()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.click()
  await page.getByRole('complementary').getByRole('link', { name: 'Sales Overview' }).click()
  await page.getByRole('button', { name: 'Last 30 days' }).first().click()
  await expect(page).toHaveURL(/salesRange=rolling30/)
  await page.getByText('Compare with previous period').click()
  await expect(page.getByText('Change in net sales')).toBeVisible()
  await page.getByRole('button', { name: 'Bar chart' }).click()
  await expect(page.locator('.recharts-bar')).toBeVisible()
})

test('mobile date selector updates the graph range', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/businesses/demo/sales-overview')
  await page.locator('main select:visible').first().selectOption('rolling7')
  await expect(page).toHaveURL(/salesRange=rolling7/)
  await expect(page.locator('.recharts-area')).toBeAttached()
})
