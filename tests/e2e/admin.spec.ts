import { test, expect } from '@playwright/test'
const base = '/admin/demo'
const key = 'ordexa:admin:demo:v1'
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
})
test('demo stays isolated and records a business suspension', async ({ page }) => {
  const api: string[] = []
  page.on('request', (r) => {
    if (
      ['fetch', 'xhr'].includes(r.resourceType()) &&
      new URL(r.url()).pathname.startsWith('/api/')
    )
      api.push(r.url())
  })
  await page.goto(base)
  await expect(page.getByRole('link', { name: 'Thazin Fashion' })).toBeVisible()
  await page.screenshot({ path: test.info().outputPath('overview.png') })
  await page.getByRole('link', { name: 'Businesses', exact: true }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page).toHaveURL(/page=2/)
  await page.getByRole('searchbox').fill('Thazin')
  await page.getByRole('link', { name: 'Thazin Fashion' }).click()
  await page.getByRole('button', { name: 'Suspend' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').fill('Test review')
  await dialog.getByRole('button', { name: 'Suspend' }).click()
  await expect(page.getByRole('button', { name: 'Reactivate' })).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Activity log' }).click()
  await page.getByRole('button', { name: 'Suspend', exact: true }).click()
  await expect(dialog.getByText('Test review')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Reactivate' }).click()
  await dialog.getByRole('button', { name: 'Reactivate' }).click()
  await expect(dialog).toBeHidden()
  expect(api).toEqual([])
  await page.getByRole('link', { name: 'Exit admin' }).click()
  await expect(page).toHaveURL(/businesses\/demo\/dashboard/)
})
test('limits, settings and reset are separate actions', async ({ page }) => {
  await page.goto(base + '/ai-limits')
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
  const dialog = page.getByRole('dialog')
  const save = () => dialog.getByRole('button', { name: 'Save' }).click()
  await button('Edit limits').click()
  await dialog.getByLabel('Monthly limit').fill('-1')
  await save()
  await expect(dialog.getByRole('alert')).toBeVisible()
  await dialog.getByLabel('Monthly limit').fill('37')
  await save()
  await expect(dialog).toBeHidden()
  await page.reload()
  await button('Edit limits').click()
  await expect(dialog.getByLabel('Monthly limit')).toHaveValue('37')
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByRole('button', { name: /Default AI limits/ }).click()
  await dialog.getByLabel('Monthly limit').fill('800')
  await save()
  const monthly = () =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).settings.defaults.monthly, key)
  expect(await monthly()).toBe(500)
  await button('Save').click()
  await expect.poll(monthly).toBe(800)
  await button('Reset demo').click()
  await dialog.getByRole('button', { name: 'Reset demo' }).click()
  await expect.poll(monthly).toBe(500)
})
test('Myanmar reflow and mobile navigation', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto(base)
  await page.getByRole('button', { name: 'မြန်မာ' }).click()
  await expect(page.getByRole('heading', { name: 'အနှစ်ချုပ်' })).toBeVisible()
  for (const width of [375, 390, 720, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width === 720 ? 450 : 812 })
    for (const path of [
      '',
      'users',
      'businesses',
      'administrators',
      'ai-usage',
      'ai-limits',
      'activity-logs',
      'settings',
    ]) {
      if (width < 1024) await page.getByRole('button', { name: 'မီနူး' }).click()
      const href = base + (path ? '/' + path : '')
      await page.locator('nav:visible a[href="' + href + '"]').click()
      await expect(page).toHaveURL(href)
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await page.evaluate('document.fonts.ready.then(()=>true)')
      expect(
        await page.evaluate<number>('document.documentElement.scrollWidth'),
        path + ' ' + width,
      ).toBeLessThanOrEqual(width)
    }
    if (width === 375) {
      await page.getByRole('button', { name: 'မီနူး' }).click()
      await page.getByRole('link', { name: 'အနှစ်ချုပ်' }).click()
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(page.getByRole('heading', { name: 'အနှစ်ချုပ်' })).toBeVisible()
      await page.screenshot({ animations: 'disabled', path: test.info().outputPath('mobile.png') })
    }
  }
})
test('grant, change and remove demo access', async ({ page }) => {
  await page.goto(base + '/administrators')
  const dialog = page.getByRole('dialog')
  await page.getByRole('button', { name: 'Add administrator' }).click()
  await dialog.getByRole('combobox').first().selectOption('u4')
  await dialog.getByRole('button', { name: 'Save' }).click()
  const row = page.getByRole('row').filter({ hasText: 'Su Mon' })
  await row.getByRole('button', { name: 'Role' }).click()
  await dialog.getByRole('combobox').selectOption('SUPPORT_ADMIN')
  await dialog.getByRole('button', { name: 'Save' }).click()
  await expect(row).toContainText('Support Admin')
  await row.getByRole('button', { name: 'Remove access' }).click()
  await dialog.getByRole('button', { name: 'Remove access' }).click()
  await expect(row).toHaveCount(0)
})
test('invalid local snapshot can be reset', async ({ page }) => {
  await page.addInitScript((k) => localStorage.setItem(k, 'invalid'), key)
  await page.goto(base)
  await expect(page.getByText('Admin demo unavailable')).toBeVisible()
  await page.getByRole('button', { name: 'Reset demo' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reset demo' }).click()
  await expect(page.getByRole('link', { name: 'Thazin Fashion' })).toBeVisible()
})
test('account menu exits the demo and platform routes deny access', async ({ page }) => {
  await page.goto('/businesses/demo/dashboard')
  await page.getByRole('button', { name: 'Demo account' }).first().click()
  await page.getByRole('link', { name: 'Back to home' }).click()
  await expect(page).toHaveURL('/')
  await expect(
    page.getByRole('navigation', { name: 'Navigation' }).getByRole('link', { name: 'Sign in' }),
  ).toBeVisible()
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) => route.fulfill({ status: 401, json: {} }),
  )
  await page.goto('/admin/users')
  await expect(
    page.getByRole('heading', {
      name: /^(Platform administration unavailable|Sign in to Ordexa)$/,
    }),
  ).toBeVisible({ timeout: 20000 })
  await expect(page.getByRole('link', { name: 'Thazin Fashion' })).toHaveCount(0)
  await expect(page.getByRole('table')).toHaveCount(0)
})

test('compact navigation keeps its labels and a single page title', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 840 })
  await page.goto(base)
  await page.getByRole('button', { name: 'Collapse sidebar' }).click()
  await page.getByRole('link', { name: 'Businesses', exact: true }).click()
  await expect(page.locator('main h1')).toHaveCount(1)
  await expect(page.locator('main h1')).toHaveText('Businesses')
  await page.reload()
  await page.getByRole('button', { name: 'Expand sidebar' }).click()
  await expect(page.getByRole('button', { name: 'Collapse sidebar' })).toHaveAttribute(
    'aria-expanded',
    'true',
  )
})
