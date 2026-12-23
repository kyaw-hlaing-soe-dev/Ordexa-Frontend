import assert from 'node:assert/strict'
import { chromium, request } from '@playwright/test'

const { ORDEXA_TEST_ENV, ORDEXA_TEST_URL, ORDEXA_BUSINESS_ID } = process.env
assert.equal(ORDEXA_TEST_ENV, 'development')
const origin = new URL(ORDEXA_TEST_URL)
assert(origin.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(origin.hostname))
assert.match(ORDEXA_BUSINESS_ID ?? '', /^[a-f0-9-]{36}$/i)
const shop = '/api/v1/businesses/' + ORDEXA_BUSINESS_ID + '/'
const routes = [
  ...['dashboard', 'orders', 'members', 'performance', 'marketing-planner/plans'].map(
    (path) => shop + path,
  ),
  '/api/v1/admin/me',
]
const expected = {
  owner: [200, 200, 200, 200, 200, 403],
  manager: [200, 200, 403, 200, 403, 403],
  staff: [200, 403, 403, 403, 403, 403],
  other: routes.map(() => 403),
  // The platform administrator belongs to the other test shop only.
  admin: [403, 403, 403, 403, 403, 200],
}
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const path of routes) {
    const response = await request.newContext({ baseURL: origin.origin })
    try {
      assert.equal((await response.get(path, { maxRedirects: 0 })).status(), 401, path)
    } finally {
      await response.dispose()
    }
  }
  for (const [role, statuses] of Object.entries(expected)) {
    const key = 'ORDEXA_' + role.toUpperCase() + '_STATE'
    assert(process.env[key], 'Missing ' + key)
    const page = await browser.newPage({ storageState: process.env[key] })
    await page.goto(new URL('/onboarding', origin).href)
    await page.waitForURL(/\/businesses\/[^/]+\/dashboard/)
    assert.equal(new URL(page.url()).origin, origin.origin)
    const results = await page.evaluate(async (paths) => {
      const token = await window.Clerk.session.getToken({ skipCache: true })
      if (!token) throw Error('No Clerk session')
      return Promise.all(
        paths.map(
          async (path) =>
            (
              await fetch(path, {
                headers: { Authorization: 'Bearer ' + token },
                redirect: 'error',
                cache: 'no-store',
              })
            ).status,
        ),
      )
    }, routes)
    assert.deepEqual(results, statuses, role + ' access ' + results.join(','))
    console.log(role, results)
    await page.close()
  }
} finally {
  await browser.close()
}
