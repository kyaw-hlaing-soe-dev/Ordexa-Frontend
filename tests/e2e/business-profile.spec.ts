import { test, expect } from '@playwright/test'
const path = '/businesses/demo/profile'
for (const lang of ['my', 'en']) {
  test('business profile workflow ' + lang, async ({ page }, info) => {
    await page.addInitScript((language) => localStorage.setItem('landing-language', language), lang)
    await page.goto(path)
    const name = page.locator('#shop-name')
    await expect(name).toBeVisible()
    const save = page.locator('button[form=profile-form]:visible')
    await expect(save).toBeDisabled()
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 })
      await page.screenshot({ path: info.outputPath(width + '.png'), fullPage: true })
      expect(await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
        true,
      )
      if (width >= 768) {
        const first = await name.boundingBox()
        const second = await page.locator('#shop-category').boundingBox()
        expect(first?.width).toBe(second?.width)
        expect(first?.height).toBe(second?.height)
      }
    }
    await name.fill('Cherry')
    const category = page.locator('#shop-category')
    await save.click()
    await expect(category).toBeFocused()
    await category.click()
    await page.getByRole('option').first().click()
    await page.locator('[name="products.0.name"]').fill('Shirt')
    await page.locator('form summary').first().click()
    await page.locator('#shop-phone').fill('12')
    await page.locator('form summary').first().click()
    await save.click()
    await expect(page.locator('#shop-phone')).toBeFocused()
    await page.locator('#shop-phone').fill('၀၉၁၂၃၄၅၆၇၈၉')
    await page.locator('form summary').last().click()
    await page.locator('#shop-telegram').fill('@cherryshop')
    await page.locator('input[type=file]').setInputFiles({
      name: 'test.png',
      mimeType: 'image/png',
      buffer: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFAAH/VscvDQAAAABJRU5ErkJggg==',
        'base64',
      ),
    })
    await expect(page.locator('main img')).toBeVisible()
    await save.click()
    await expect(page.getByRole('heading', { name: 'Cherry' })).toBeVisible()
    await page.reload()
    await expect(page.locator('main img')).toBeVisible()
    await expect(page.locator('main a')).toHaveAttribute('href', 'https://t.me/cherryshop')
    await page.setViewportSize({ width: 375, height: 800 })
    await page.screenshot({ path: info.outputPath('profile.png'), fullPage: true })
    await page.locator('main button').last().click()
    await name.fill('Changed')
    await page.getByRole('button', { name: lang === 'en' ? 'Cancel' : 'မလုပ်တော့ပါ' }).click()
    await page.getByRole('button', { name: lang === 'en' ? 'Keep editing' : 'ဆက်ပြင်မယ်' }).click()
    await expect(name).toHaveValue('Changed')
    await page.getByRole('button', { name: lang === 'en' ? 'Cancel' : 'မလုပ်တော့ပါ' }).click()
    await page
      .getByRole('button', { name: lang === 'en' ? 'Discard' : 'ဖျက်မယ်', exact: true })
      .click()
    await expect(page.getByRole('heading', { name: 'Cherry' })).toBeVisible()
    await page.goto('/businesses/demo/marketing-analyst')
    await expect(page.locator('#analyst-products')).toHaveValue('Shirt')
    await expect(page.locator('#analyst-category')).toHaveValue('fashion')
    await page.goto('/businesses/demo/dashboard')
    await expect(page.locator('main').getByText('Cherry')).toBeVisible()
  })
}

test('protects unsaved edits and saves multiple products', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto('/businesses/demo/dashboard')
  await page.getByRole('complementary').hover()
  await page.getByRole('link', { name: 'Business Profile' }).click()
  await page.mouse.move(600, 200)
  const name = page.locator('#shop-name')
  await name.fill('Tea House')
  await page.goBack()
  await page.getByRole('button', { name: 'Keep editing', exact: true }).last().click()
  await expect(name).toHaveValue('Tea House')
  await page.locator('#shop-category').click()
  await page.getByRole('option').nth(2).click()
  await page.locator('[name="products.0.name"]').fill('Tea')
  await page.getByRole('button', { name: 'Add product' }).click()
  await page.locator('[name="products.1.name"]').fill('Coffee')
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('bad') })
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByRole('button', { name: 'Save shop profile' }).click()
  await expect(page.getByRole('heading', { name: 'Tea House' })).toBeVisible()
  await page.getByRole('button', { name: 'Edit profile' }).click()
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled()
  await name.fill('Cafe')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Cafe' })).toBeVisible()
  await page.goto('/businesses/demo/marketing-analyst')
  await expect(page.locator('#analyst-products')).toHaveValue('')
  await page.locator('form details').first().locator('summary').click()
  await page.getByRole('button', { name: 'Coffee' }).click()
  await expect(page.locator('#analyst-products')).toHaveValue('Coffee')
  await page.goto('/businesses/other/profile')
  await expect(
    page.getByRole('heading', { name: /^(Page unavailable|Sign in to Ordexa)$/ }),
  ).toBeVisible({ timeout: 20000 })
  await expect(page.getByText('Cafe')).toHaveCount(0)
})

test('keeps a profile draft after a failed write and recovers from a malformed record', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('landing-language', 'en'))
  await page.goto(path)
  const name = page.locator('#shop-name')
  await name.fill('Orchid')
  await page.locator('#shop-category').click()
  await page.getByRole('option').first().click()
  await page.evaluate(`{
 const put=IDBObjectStore.prototype.put
 IDBObjectStore.prototype.put=function(...args){
  if(this.name==='profiles'){
   IDBObjectStore.prototype.put=put
   throw new DOMException('Full','QuotaExceededError')
  }
  return put.apply(this,args)
 }
 }`)
  const save = page.getByRole('button', { name: 'Save shop profile' })
  await save.click()
  await expect(page.getByRole('alert')).toContainText('Couldn’t save')
  await expect(name).toHaveValue('Orchid')
  await save.click()
  await expect(page.getByRole('heading', { name: 'Orchid' })).toBeVisible()
  await page.evaluate(`new Promise((resolve,reject)=>{
 const open=indexedDB.open('ordexa-demo-profiles')
 open.onsuccess=()=>{
 const db=open.result
 const tx=db.transaction('profiles','readwrite')
 tx.objectStore('profiles').put({name:'Broken'},'demo')
 tx.oncomplete=()=>{db.close();resolve()}
 tx.onabort=()=>reject(tx.error)
 }
 open.onerror=()=>reject(open.error)
 })`)
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('damaged')
  await expect(name).toHaveValue('')
})
