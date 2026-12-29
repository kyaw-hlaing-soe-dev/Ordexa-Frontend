import { expect, test } from '@playwright/test'

test.describe('Landing and sign-in smoke test', () => {
  test('toggles language, shows seller workflow, and navigates to sign in', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('#demo-title')).toHaveCount(0)
    await expect(page.getByRole('link', { name: /Preview dashboard/i })).toHaveCount(0)
    await page.getByRole('button', { name: /English/ }).click()
    await expect(page.getByRole('heading', { name: /The sale is in the chat/i })).toBeVisible()

    await page
      .getByRole('link', { name: /^Sign in$/i })
      .first()
      .click()
    await expect(page).toHaveURL(/\/login$/)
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
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'only light')
    await expect(page.locator('html')).toHaveCSS('color-scheme', /^(only light|light only)$/)
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await expect(page.locator('#root')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  }

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Chat မှာ ရောင်းပြီးပြီ။')
  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.getByRole('button', { name: 'မြန်မာ', exact: true }).click()
  await page.setViewportSize({ width: 375, height: 850 })
  await page.goto('/businesses/demo/dashboard')
  await expect(page.locator('html')).toHaveAttribute('lang', 'my')
  await expect(page.getByRole('heading', { level: 1, name: 'ခြုံငုံသုံးသပ်ချက်' })).toBeVisible()
  await expect(page.locator('.dashboard-layout main')).toHaveCSS(
    'background-color',
    'rgb(247, 248, 248)',
  )
})

test('seller workflow fits both languages on mobile and desktop and respects reduced motion', async ({
  page,
}) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const language of ['en', 'my']) {
      await page.goto('/')
      await page.evaluate((lang) => localStorage.setItem('landing-language', lang), language)
      await page.goto('/')
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      await expect(page.locator('.closing-section h2')).toHaveCSS('color', 'rgb(255, 255, 255)')
      await expect(page.locator('.workflow-step')).toHaveCount(3)
      await expect(page.locator('.seller-landing')).not.toContainText(
        /\bPOS\b|\bPENDING\b|storefront|shopping cart/i,
      )
      expect(await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
        true,
      )
      const logo = page.locator('.landing-nav .odexa-logo')
      await expect(logo).toHaveAttribute('aria-label', 'Ordexa')
      await expect(logo).toHaveCSS('width', '40px')
      await expect(logo).toHaveCSS('height', '40px')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await expect(logo).toHaveCSS('animation-name', 'none')
      await expect(page.locator('.telegram-mascot-body')).toHaveCSS('animation-name', 'none')
      await expect(page.locator('.order-packet-tiktok')).toHaveCSS('animation-name', 'none')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await expect(logo).toHaveCSS('animation-name', 'odexa-reveal')
      await page.locator('.order-scene-replay').click()
      await expect(page.locator('.order-scene-replay')).toBeFocused()
      await expect(page.locator('.telegram-mascot-body')).toHaveCSS('animation-name', 'mascot-hop')
      await expect(page.locator('.order-packet-tiktok')).toHaveCSS(
        'animation-name',
        'intake-tiktok',
      )
      const advance = page.locator('.order-walkthrough button')
      await advance.click()
      await expect(page.locator('.quantity-options')).toBeVisible()
      await expect(advance).toBeFocused()
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await advance.click()
      await expect(page.locator('.order-status')).toHaveText([
        'CONFIRMED',
        'PACKING',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
      ])
      await advance.click()
      await expect(page.locator('.parsed-message')).toBeVisible()
      if (width === 375) {
        await page.locator('.menu-toggle').click()
        await expect(page.locator('#shop-navigation')).toBeVisible()
        await page.locator('#shop-navigation a').first().focus()
        await page.keyboard.press('Escape')
        await expect(page.locator('#shop-navigation')).toBeHidden()
        await expect(page.locator('.menu-toggle')).toBeFocused()
      }
    }
  }
})

test('starts in Myanmar and remembers language changes from Settings', async ({ page }) => {
  await page.goto('/businesses/demo/dashboard')
  await expect(page.getByRole('heading', { level: 1, name: 'ခြုံငုံသုံးသပ်ချက်' })).toBeVisible()
  await page.getByRole('link', { name: 'ဆက်တင်များ' }).click()
  const myanmar = page.getByRole('radio', { name: 'မြန်မာ' })
  const english = page.getByRole('radio', { name: 'English' })
  await expect(myanmar).toBeChecked()
  await english.check()
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
  await page.reload()
  await expect(english).toBeChecked()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await page.setViewportSize({ width: 375, height: 850 })
  await page.goto('/admin/demo/settings')
  await expect(english).toBeChecked()
  await myanmar.check()
  await page.goto('/businesses/demo/settings')
  await expect(myanmar).toBeChecked()
  await expect(page.locator('html')).toHaveAttribute('lang', 'my')
})
