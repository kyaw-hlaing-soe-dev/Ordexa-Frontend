import { beforeEach, expect, it, vi } from 'vitest'
import { getPerformance } from '../api/performance.api'

const response = {
  businessId: 'business-1',
  period: 'week',
  status: 'unavailable',
  account: null,
  report: null,
  evidence: [],
  verification: 'not_verified',
}

function mockFetch(body: unknown) {
  const fetcher = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  )
  vi.stubGlobal('fetch', fetcher)
  return fetcher
}

beforeEach(() => {
  vi.unstubAllGlobals()
})

it('preserves provider-unavailable status without inventing performance values', async () => {
  const fetcher = mockFetch({ data: response })

  const performance = await getPerformance('business-1', 'week')

  expect(performance.account).toBeNull()
  expect(performance.periods.week).toEqual({ status: 'empty' })
  expect(fetcher.mock.calls[0][0]).toBe('/api/v1/businesses/business-1/performance?period=week')
})

it('rejects a response scoped to another business', async () => {
  mockFetch({ data: { ...response, businessId: 'business-2' } })

  await expect(getPerformance('business-1', 'week')).rejects.toThrow(
    'Performance response scope did not match the request.',
  )
})
