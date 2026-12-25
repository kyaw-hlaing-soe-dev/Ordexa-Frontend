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
  test(
    'dashboard and Analyst labels have strong contrast in ' + lang,
    async ({ page }, testInfo) => {
      await page.addInitScript(
        (language) => localStorage.setItem('landing-language', language),
        lang,
      )
      await page.goto('/businesses/demo/dashboard')
      const sidebar = page.getByRole('complementary')
      await sidebar.hover()
      const section = sidebar.locator('h2').first()
      await expect(section).toHaveCSS('opacity', '1')
      await expect(sidebar).toHaveCSS('width', '272px')
      const groups =
        lang === 'en'
          ? ['Overview', 'Sales & Operations', 'Marketing', 'Management']
          : ['အနှစ်ချုပ်', 'အရောင်းနှင့် လုပ်ငန်းများ', 'စျေးကွက်ရှာဖွေရေး', 'စီမံခန့်ခွဲရေး']
      for (const name of groups) {
        await expect(sidebar.getByRole('heading', { name, exact: true })).toHaveCSS(
          'font-weight',
          '200',
        )
      }
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      expect(await contrast(section)).toBeGreaterThanOrEqual(7)
      expect(await contrast(sidebar.locator('[aria-current="page"]'))).toBeGreaterThanOrEqual(7)
      const analyst = sidebar.locator('a[href$="/marketing-analyst"]')
      await expect(analyst).toHaveCSS('font-weight', '500')
      await expect(page.getByRole('heading', { level: 1 })).toHaveCSS('font-weight', '700')
      expect(await contrast(analyst)).toBeGreaterThanOrEqual(7)
      await sidebar.screenshot({ path: testInfo.outputPath('sidebar.png') })
      await analyst.click()
      await page.mouse.move(600, 100)
      const product = page.getByRole('textbox').first()
      await expect(product).toBeVisible()
      await expect(page.locator('main h1')).toHaveCSS('font-weight', '700')
      await expect(page.locator('form button[type="submit"]')).toHaveCSS('font-weight', '600')
      await expect(product).toHaveCSS('font-weight', '400')
      await expect(page.locator('main h1')).toHaveCSS('font-size', '28px')
      await expect(page.locator('main h2').first()).toHaveCSS('font-size', '22px')
      await expect(page.locator('main h2').first()).toHaveCSS('font-weight', '700')
      await expect(page.locator('main h2 + p')).toHaveCount(0)
      await expect(page.locator('label[for="analyst-products"]')).toHaveCSS('font-weight', '600')
      expect(await contrast(product, undefined, 'borderTopColor')).toBeGreaterThanOrEqual(3)
      await page.keyboard.press('Tab')
      await product.focus()
      await expect(product).toHaveCSS('outline-style', 'solid')
      expect(await contrast(product, undefined, 'outlineColor')).toBeGreaterThanOrEqual(3)
      expect(await contrast(product, '::placeholder')).toBeGreaterThanOrEqual(7)
      expect(await contrast(page.locator('main [aria-current="page"]'))).toBeGreaterThanOrEqual(4.5)
      expect(await contrast(page.locator('form button[type="submit"]'))).toBeGreaterThanOrEqual(4.5)
    },
  )
}

for (const lang of ['en', 'my']) {
  test(
    'loads local type across public and workspace routes in ' + lang,
    async ({ page }, testInfo) => {
      await page.addInitScript(
        (language) => localStorage.setItem('landing-language', language),
        lang,
      )
      await page.emulateMedia({ colorScheme: 'dark' })
      test.setTimeout(120000)
      await page.goto('/businesses/demo/marketing-analyst')
      await page.locator('#analyst-category').selectOption('fashion')
      await page.locator('#analyst-products').fill('T-shirt')
      await page.locator('form button[type=submit]').click()
      await page
        .getByRole('button', { name: lang === 'en' ? 'Save report' : 'သိမ်းမယ်', exact: true })
        .click()
      await expect(page).toHaveURL(/report=/)
      const reportPath = page.url().split('&section=')[0]
      const routes = [
        '/',
        '/login',
        '/register',
        '/missing-page',
        '/businesses/demo/dashboard',
        '/businesses/demo/marketing-analyst?view=new',
        reportPath,
        reportPath + '&section=videos',
        reportPath + '&section=interests',
        reportPath + '&section=shops',
        reportPath + '&section=popular',
      ]

      // 720 x 450 and 512 x 384 model desktop reflow at 200% browser zoom.
      for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 720, 512]) {
        await page.setViewportSize({
          width,
          height: width === 720 ? 450 : width === 512 ? 384 : 850,
        })
        for (const [index, path] of routes.entries()) {
          await page.goto(path)
          await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
          const heading = page.locator('main').getByRole('heading').first()
          if (path.includes('report='))
            await expect(page.locator('main nav').last().getByRole('button')).toHaveCount(5)
          await expect(heading).toBeVisible()
          await expect(page.locator('body')).toHaveCSS('font-weight', '400')
          const fonts = await page.locator('body').evaluate(async (body) => {
            const fonts = body.ownerDocument.fonts
            await fonts.ready
            return Array.from(fonts, (font: { status: string; family: string }) =>
              font.status === 'loaded' ? font.family : '',
            )
          })
          expect(fonts).toContain(lang === 'my' ? 'Noto Sans Myanmar' : 'Roboto')
          expect(
            await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth),
            path,
          ).toBe(true)
          if (width === 375 || (width === 768 && path.includes('report=')))
            await page.screenshot({
              path: testInfo.outputPath('page-' + width + '-' + index + '.png'),
            })
        }
      }
    },
  )
}
