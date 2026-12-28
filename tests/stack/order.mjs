import { expect } from '@playwright/test'

export async function verifyOrder(page, prefix, sku) {
  const watch = (method, path) =>
    page.waitForResponse(
      (r) =>
        r.request().method() === method &&
        new URL(r.url()).pathname === '/api/v1' + new URL(prefix).pathname + path,
    )
  const sales = async () => {
    const pending = watch('GET', 'dashboard')
    await page.goto(prefix + 'dashboard')
    const { data } = await (await pending).json()
    return BigInt(data.summary.sales)
  }
  const before = await sales()
  await page.goto(prefix + 'orders')
  const button = (name) => page.getByRole('button', { name, exact: true })
  await button('New order').click()
  await page.getByLabel('Customer name').fill('Customer ' + sku)
  await page.getByLabel(/^Phone/).fill('090000001')
  await page.getByLabel('Delivery address').fill('Yangon')
  const item = page.getByRole('button', { name: new RegExp(sku) })
  await item.click()
  await item.click()
  const pending = watch('POST', 'orders')
  await button('Submit for approval').click()
  const result = await pending
  expect(result.status()).toBe(201)
  const { data: order } = await result.json()
  expect(order.totalAmount).toBe('50000')
  await page.reload()
  await page.getByRole('button', { name: new RegExp(order.orderNumber) }).click()
  for (const [label, action] of [
    ['Confirm and deduct stock', 'confirm'],
    ['Mark packed', 'pack'],
    ['Dispatch', 'workflow'],
    ['Mark delivered', 'deliver'],
    ['Courier collected', 'workflow'],
    ['Shop received', 'workflow'],
  ]) {
    if (label === 'Dispatch') {
      await page.getByLabel('Courier', { exact: true }).fill('Local')
      await page.getByLabel('Tracking number').fill('ABC')
    }
    const changed = watch('POST', 'orders/' + order.id + '/' + action)
    await button(label).click()
    expect((await changed).status()).toBe(200)
  }
  await expect(page.locator('.manual-orders fieldset').first()).toContainText('Shop received')
  await expect(page.locator('.manual-orders fieldset').first()).toBeEnabled()
  // Ignore late product refetches from the order screen.
  await page.goto('about:blank')
  const catalog = watch('GET', 'products')
  await page.goto(prefix + 'products')
  const { data } = await (await catalog).json()
  expect(data.find((product) => product.sku === sku)?.remaining).toBe(8)
  expect(await sales()).toBe(before + 50000n)
}
