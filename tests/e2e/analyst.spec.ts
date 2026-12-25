import { expect, test, type Page } from '@playwright/test'
const path = '/businesses/demo/marketing-analyst'
async function analyzeFashion(page: Page) {
  await page.goto(path)
  await page.locator('#analyst-category').selectOption('fashion')
  await page.locator('#analyst-products').fill('Oversized T-shirts')
  await page.locator('form button[type=submit]').click()
  await expect(page.locator('.analyst-report-nav')).toBeVisible()
}

async function checkWidth(page: Page) {
  expect(await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
}

test('opens evidence, filters bookmarks and manages a saved report', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 850 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto('/businesses/demo/dashboard')
  await page.getByRole('complementary').getByRole('link', { name: 'Marketing Analyst' }).click()
  await expect(page.getByText('Demo Mode')).toBeVisible()
  await page.mouse.move(700, 150)
  await expect(page.getByRole('complementary').filter({ hasText: 'Ordexa' })).toHaveCSS(
    'width',
    '68px',
  )
  await expect(page.locator('.dashboard-layout')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  )
  await checkWidth(page)
  await expect(page.getByText('Sample report')).toHaveCount(0)
  await expect(page.locator('a[href*="view=sample"]')).toHaveCount(0)
  await page.screenshot({ path: testInfo.outputPath('home.png') })
  await expect(page.getByLabel('Product category')).toHaveValue('')
  const analyze = page.getByRole('button', { name: 'Analyze My Market' })
  await analyze.click()
  await expect(page.getByRole('alert')).toHaveText(['Choose a category', 'Enter a product name'])
  await page.getByLabel('Product category').selectOption('fashion')
  await expect(page.getByRole('button', { name: /Try an example/ })).toHaveCount(0)
  await expect(page.getByLabel('Product name')).toHaveAttribute(
    'placeholder',
    'Enter a product name',
  )
  await page.getByLabel('Product name').fill('Oversized T-shirts')
  await expect(page.getByLabel('Product name')).toHaveValue('Oversized T-shirts')
  await page.getByText(/More options/).click()
  const urls = page.getByLabel('TikTok video URLs')
  await urls.fill('invalid')
  await page.getByText(/More options/).click()
  await analyze.click()
  await expect(urls).toBeVisible()
  await expect(urls).toHaveAttribute('aria-invalid', 'true')
  await urls.fill('')
  await page.getByLabel('Your observations').fill('Shop note')
  await analyze.click()
  await expect(page.getByRole('progressbar')).toBeVisible()
  await expect(page.getByText('What should I do next?')).toBeVisible()
  await expect(page.getByText('Partial results')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('report.png') })
  const evidence = page.getByRole('button', { name: /Two looks, one tee/ }).first()
  await evidence.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Demo only. No original video.')).toBeVisible()
  await expect(dialog.getByRole('link', { name: 'Watch original video' })).toHaveCount(0)
  await page.screenshot({ path: testInfo.outputPath('drawer.png') })
  await dialog.getByText('Save video').click()
  await expect(dialog.getByText('Unsave video')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(evidence).toBeFocused()
  for (const section of ['Content', 'Customers', 'Competitors', 'Videos']) {
    await page.getByRole('button', { name: section, exact: true }).click()
    await checkWidth(page)
  }
  const filter = page.getByRole('button', { name: 'Saved Videos', exact: true })
  await filter.click()
  await expect(filter).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('View analysis', { exact: true })).toHaveCount(1)
  await page.getByLabel('Sort by').selectOption('views')
  await page.getByText('More filters').click()
  await page.getByLabel('Creator').selectOption({ index: 2 })
  await expect(page.getByText('No matching videos')).toBeVisible()
  await page.getByText('More filters').click()
  await page.getByText('Clear filters').click()
  await expect(page.getByLabel('Sort by')).toHaveValue('views')
  await expect(page.getByText('View analysis', { exact: true })).toHaveCount(8)
  await page.getByRole('button', { name: 'Save report' }).click()
  await expect(page).toHaveURL(/report=/)
  await page.reload()
  await expect(page.getByText('Report saved')).toBeVisible()
  await page.getByRole('link', { name: 'Home', exact: true }).click()
  await page.getByLabel('Product name').fill('Another tee')
  await page.getByText('Latest saved analysis', { exact: false }).click()
  const preview = page.getByRole('button', { name: /Two looks, one tee/ }).first()
  await preview.click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByLabel('Product name')).toHaveValue('Another tee')
  await page.getByRole('link', { name: 'Analysis History' }).click()
  await page.getByLabel(/Report actions/).click()
  await page.getByRole('button', { name: 'Rename' }).click()
  await page.getByLabel('Report title').fill('December tees')
  await page.getByRole('button', { name: 'Rename' }).click()
  await expect(page.getByRole('link', { name: 'December tees' })).toBeVisible()
  await page.getByLabel(/Report actions/).click()
  await page.getByRole('button', { name: 'Delete' }).click()
  await dialog.getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByText(/No saved reports yet/)).toBeVisible()
  await page.getByRole('link', { name: 'Saved Videos' }).click()
  await expect(page.getByRole('button', { name: 'Unsave video' })).toBeVisible()
})

test('Myanmar owner can use the form and inspect videos on a phone', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto(path)
  await expect(page.getByText('ဘာ Content တင်သင့်လဲ?')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('home.png') })
  await page.getByRole('button', { name: 'လုပ်ငန်းမီနူး' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByLabel('ပစ္စည်းအမျိုးအစား').selectOption('beauty')
  await page.getByLabel('ပစ္စည်းအမည်').fill('နေရောင်ကာခရင်မ်')
  await checkWidth(page)
  await page.getByRole('button', { name: 'စျေးကွက် လေ့လာမယ်' }).click()
  await expect(page.getByText('အခု ဘာလုပ်သင့်လဲ?')).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('report.png') })
  await checkWidth(page)
  await expect(page.getByText('ဝယ်သူ', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'လေ့လာထားတဲ့ Video' }).click()
  await checkWidth(page)
  await page.getByText('အသေးစိတ်ကြည့်မယ်', { exact: true }).first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'သိမ်းမယ်', exact: true }).click()
  await expect(page.getByText('သိမ်းပြီးပါပြီ', { exact: true }).first()).toBeVisible()
})

test('an unsaved report opens and respects compact tablet widths', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 980 })
  await page.goto(path + '?view=sample')
  await expect(page.locator('#analyst-category')).toBeVisible()
  await expect(page.getByText('နမူနာ လေ့လာချက်')).toHaveCount(0)
  await analyzeFashion(page)
  await expect(page.getByText('အခု ဘာလုပ်သင့်လဲ?')).toBeVisible()
  await checkWidth(page)
  await page.getByRole('button', { name: 'ပြိုင်ဘက်ဆိုင်များ', exact: true }).click()
  await checkWidth(page)
  await page.getByRole('link', { name: 'လေ့လာမှုမှတ်တမ်း', exact: true }).click()
  await expect(page.getByText(/လေ့လာချက် မသိမ်းရသေးပါ/)).toBeVisible()
})

for (const language of ['en', 'my']) {
  test(
    'new analysis has a focused category picker and a fresh start in ' + language,
    async ({ page }, testInfo) => {
      const english = language === 'en'
      await page.setViewportSize(
        english ? { width: 1366, height: 850 } : { width: 375, height: 812 },
      )
      await page.addInitScript((lang) => localStorage.setItem('landing-language', lang), language)
      await page.goto(path + '?view=new')
      const category = page.getByRole('button', {
        name: english ? 'Food' : 'စားသောက်ကုန်',
        exact: true,
      })
      await expect(category).toBeVisible()
      await expect(page.getByRole('textbox')).toHaveCount(0)
      await checkWidth(page)
      await page.screenshot({ path: testInfo.outputPath('choose.png') })
      await category.click()
      const input = page.getByLabel(english ? 'Product name' : 'ပစ္စည်းအမည်')
      await input.fill(english ? 'Tea leaf salad' : 'လက်ဖက်သုပ်')
      await page.getByRole('button', { name: english ? 'Change' : 'ပြောင်းမယ်', exact: true }).click()
      await category.click()
      await expect(input).toHaveValue(english ? 'Tea leaf salad' : 'လက်ဖက်သုပ်')
      await checkWidth(page)
      await page.screenshot({ path: testInfo.outputPath('product.png') })
      await page
        .getByRole('button', { name: english ? 'Analyze My Market' : 'စျေးကွက် လေ့လာမယ်' })
        .click()
      await expect(page).toHaveURL(/view=result/)
      await expect(
        page.getByRole('heading', { name: english ? 'What should I do next?' : 'အခု ဘာလုပ်သင့်လဲ?' }),
      ).toBeVisible()
      await checkWidth(page)
      await page.getByRole('link', { name: english ? 'New Analysis' : 'အသစ်လေ့လာမယ်' }).click()
      await expect(page).toHaveURL(/view=new/)
      await expect(category).toBeVisible()
      await category.click()
      await expect(input).toHaveValue('')
    },
  )
}

test('Myanmar recommendations keep all three filming ideas beside their own sources', async ({
  page,
}, testInfo) => {
  await analyzeFashion(page)
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 850 })
    await expect(page.getByRole('article')).toHaveCount(3)
    await checkWidth(page)
    await page.screenshot({ path: testInfo.outputPath('sample-' + width + '.png'), fullPage: true })
    for (const [name, clip] of [
      ['ဆိုဒ်ရွေးနည်း ပြပါ', 'တီရှပ်တစ်ထည်'],
      ['ကျသင့်ငွေကို ဖော်ပြပါ', 'ဘယ်လောက်လဲ'],
      ['အသင့်ရှိတာနဲ့ ကြိုမှာရတာ ခွဲပြပါ', 'ကြိုမှာရလား'],
    ]) {
      const article = page.getByRole('article', { name })
      await expect(article.getByText('ဒီလို စမ်းကြည့်ပါ')).toBeVisible()
      await expect(article.getByRole('heading')).toHaveCSS('font-weight', '700')
      await expect(article.locator('header p').first()).toHaveCSS('font-weight', '300')
      await expect(article).toHaveCSS('border-top-style', 'solid')
      const sources = article
        .getByRole('group', { name: /ကိုးကားထားတဲ့/ })
        .getByRole('button')
        .filter({ hasText: /./ })
      await expect(sources).toHaveCount(2)
      await expect(sources.first()).toContainText(clip)
      await sources.first().press('Enter')
      await expect(page.getByRole('dialog')).toContainText(clip)
      await page.keyboard.press('Escape')
      await expect(sources.first()).toBeFocused()
      await expect(page.getByRole('article')).toHaveCount(3)
    }
  }
})

test('keeps report evidence, filters and sorting in context after saving', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.setViewportSize({ width: 375, height: 812 })
  await analyzeFashion(page)
  await expect(page.getByText('Shoppers ask about larger sizes.')).toBeVisible()
  const section = (name: string) => page.getByRole('button', { name, exact: true })
  await section('Customers').click()
  await page
    .getByText(/Examples and reasons/)
    .first()
    .click()
  await page
    .getByRole('group', { name: 'Supporting videos' })
    .first()
    .getByRole('button')
    .first()
    .click()
  await expect(page.getByText('Demo only. No original video.')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(section('Customers')).toHaveAttribute('aria-current', 'page')
  await section('Competitors').click()
  await expect(page.getByText('Average views').first()).toBeHidden()
  await page.getByText('Video statistics').first().click()
  await expect(page.getByText('Average views').first()).toBeVisible()
  await section('Videos').click()
  await section('Popular videos').click()
  await expect(page).toHaveURL(/engagement=6/)
  await page.getByLabel('Sort by').selectOption('views')
  await expect(page).toHaveURL(/engagement=6.*sort=views/)
  await section('Overview').click()
  await expect(page).toHaveURL(/engagement=6.*sort=views/)
  await section('Videos').click()
  await expect(page).toHaveURL(/engagement=6.*sort=views/)
  await section('Save report').click()
  await expect(page).toHaveURL(/engagement=6.*sort=views.*report=/)
  await expect(page).toHaveURL(/report=/)
  await page.reload()
  await expect(section('Popular videos')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByLabel('Sort by')).toHaveValue('views')
  await checkWidth(page)
})

test('keeps supplied links separate and lets owners save a clip from its card', async ({
  page,
}) => {
  const url = 'https://www.tiktok.com/@fixture/video/123'
  await page.addInitScript(() => {
    localStorage.setItem('landing-language', 'en')
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => sessionStorage.setItem('copied', value) },
    })
  })
  await page.goto(path)
  await page.getByLabel('Product category').selectOption('food')
  await page.getByLabel('Product name').fill('Tea')
  await page.getByText('More options').click()
  await page.getByLabel('TikTok video URLs').fill(url)
  await page.getByRole('button', { name: 'Analyze My Market' }).click()
  const card = page.getByRole('article').first()
  const bookmark = card.getByRole('button', { name: /^Save video/ }).first()
  await bookmark.click()
  await expect(card.getByRole('button', { name: /^Unsave video/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(card.getByRole('link', { name: 'Watch original video' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Videos', exact: true }).click()
  await page
    .getByRole('button', { name: /Your TikTok link/ })
    .first()
    .click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('link', { name: 'Watch original video' })).toHaveAttribute(
    'href',
    url,
  )
  await expect(dialog.getByText(/No content or metrics were retrieved/)).toBeVisible()
  await dialog.getByRole('button', { name: 'Copy link' }).click()
  await expect(dialog.getByRole('status')).toHaveText('Link copied')
  expect(await page.evaluate(() => sessionStorage.getItem('copied'))).toBe(url)
})

for (const lang of ['my', 'en']) {
  test(
    'keeps product fields aligned and focus choices visible in ' + lang,
    async ({ page }, testInfo) => {
      await page.addInitScript(
        (language) => localStorage.setItem('landing-language', language),
        lang,
      )
      await page.goto(path)
      const category = page.locator('#analyst-category')
      const product = page.locator('#analyst-products')
      const choices = page.getByRole('radio')
      await category.selectOption('fashion')
      await expect(product).toHaveValue('')
      await expect(product).toHaveAttribute(
        'placeholder',
        lang === 'my' ? 'ပစ္စည်းအမည် ထည့်ပါ' : 'Enter a product name',
      )
      await expect(page.getByText(/နမူနာ သုံးမယ်|Try an example/)).toHaveCount(0)
      await expect(choices).toHaveCount(4)
      await expect(choices.first()).toBeChecked()
      for (const width of [320, 375, 768, 1280]) {
        await page.setViewportSize({ width, height: 850 })
        await page.locator('main').evaluate((el) => el.ownerDocument.fonts.ready.then(() => true))
        const left = await category.boundingBox()
        const right = await product.boundingBox()
        if (!left || !right) throw new Error('Missing product controls')
        expect(left.height).toEqual(right.height)
        expect(left.width).toEqual(right.width)
        if (width >= 768) expect(left.y).toEqual(right.y)
        else expect(left.x).toEqual(right.x)
        await checkWidth(page)
        await page.screenshot({
          path: testInfo.outputPath('form-' + lang + '-' + width + '.png'),
          fullPage: true,
        })
      }
      await choices.first().press('ArrowRight')
      await expect(choices.nth(1)).toBeChecked()
      await choices.nth(2).click()
      await expect(choices.nth(2)).toBeChecked()
      await product.fill('Tea')
      await category.selectOption('food')
      await expect(product).toHaveValue('Tea')
      await expect(choices.nth(2)).toBeChecked()
      await page.locator('form button[type=submit]').click()
      await expect(page.getByRole('article').first()).toHaveAccessibleName(
        lang === 'my' ? 'ပို့ပေးတဲ့ မြို့နယ်တွေကို ပြောပါ' : 'List the townships you serve',
      )
    },
  )
}
