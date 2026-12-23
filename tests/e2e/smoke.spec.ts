import { expect, test } from '@playwright/test'

test.describe('Landing and demo workspace smoke test', () => {
  test('toggles language, runs stock demo, and navigates to demo dashboard', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('#demo-title')).toBeVisible()
    await page.getByRole('button', { name: /English/ }).click()
    await expect(
      page.getByRole('heading', { name: /Sell in store and on Telegram/i }),
    ).toBeVisible()

    await page.getByRole('link', { name: /Preview dashboard/i }).click()
    await expect(page).toHaveURL(/\/businesses\/demo\/dashboard$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeVisible()
  })
})

test('uses Myanmar and light surfaces on first visit even with a legacy dark preference', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addInitScript(() => {
    localStorage.setItem(
      'all-in-one-appearance',
      JSON.stringify({ state: { landingTheme: 'dark' }, version: 0 }),
    )
  })

  for (const path of ['/', '/login', '/businesses/demo/dashboard', '/admin/demo']) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('lang', 'my')
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await expect(page.locator('#root')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  }

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('ကုန်လက်ကျန်ကနေ လူမှုကွန်ရက်အရောင်းအထိ')
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.getByRole('button', { name: 'မြန်မာ', exact: true }).click()
  await page.setViewportSize({ width: 375, height: 850 })
  await page.goto('/businesses/demo/dashboard')
  await expect(page.locator('html')).toHaveAttribute('lang', 'my')
  await expect(page.getByRole('heading', { level: 1, name: 'ခြုံငုံသုံးသပ်ချက်' })).toBeVisible()
})
