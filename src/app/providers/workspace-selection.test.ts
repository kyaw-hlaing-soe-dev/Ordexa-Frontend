import { describe, expect, it } from 'vitest'
import { demoSessionFixture } from '../../../tests/mocks/fixtures/session.fixture'
import { getBusinessForOrganization } from './workspace-selection'

describe('getBusinessForOrganization', () => {
  const business = { ...demoSessionFixture.businesses[0], organizationId: 'org_a' }
  it('selects the verified organization even if the shop slug is its UUID', () => {
    expect(getBusinessForOrganization([business], 'org_a')).toEqual(business)
  })
  it('never falls back to the first shop or to a matching slug', () => {
    for (const id of ['org_b', business.slug, null]) {
      expect(getBusinessForOrganization([business], id)).toBeUndefined()
    }
    expect(getBusinessForOrganization(demoSessionFixture.businesses, 'org_a')).toBeUndefined()
  })
})
