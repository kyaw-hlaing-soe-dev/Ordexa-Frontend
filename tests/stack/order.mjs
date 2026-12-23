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
  await page.getByRole('button', { name: 'Create Manual Order' }).click()
  const dialog = page.getByRole('dialog')
  for (const [name, value] of Object.entries({
    customerName: 'Customer ' + sku,
    phone: '09' + Number.parseInt(sku, 16).toString().padStart(10, '0').slice(-9),
    deliveryAddress: 'Yangon',
  })) {
    await dialog.locator('input[name="' + name + '"]').fill(value)
  }
  await dialog.getByRole('combobox').first().click()
  await page.getByRole('option', { name: new RegExp(sku) }).click()
  await dialog.locator('input[name="items.0.quantity"]').fill('2')
  await dialog.locator('input[name="deliveryFee"]').fill('0')
  const pending = watch('POST', 'orders')
  await dialog.getByRole('button', { name: 'Create Order', exact: true }).click()
  const result = await pending
  expect(result.status()).toBe(201)
  const { data: order } = await result.json()
  expect(order.subtotal).toBe('50000')
  expect(order.totalAmount).toBe('50000')
  await page.reload()
  await page
    .getByRole('button', { name: 'View details ' + order.orderNumber })
    .first()
    .click()
  for (const [label, action] of [
    ['Confirmed', 'confirm'],
    ['Processing', 'pack'],
    ['Delivered', 'deliver'],
  ]) {
    const changed = watch('POST', 'orders/' + order.id + '/' + action)
    await dialog.getByRole('combobox').first().click()
    await page.getByRole('option', { name: label, exact: true }).click()
    expect((await changed).status()).toBe(200)
    await expect(dialog.getByRole('combobox').first()).toContainText(label)
  }
  const catalog = watch('GET', 'products')
  await page.goto(prefix + 'products')
  const { data } = await (await catalog).json()
  expect(data.find((product) => product.sku === sku)?.remaining).toBe(8)
  expect(await sales()).toBe(before + 50000n)
}
