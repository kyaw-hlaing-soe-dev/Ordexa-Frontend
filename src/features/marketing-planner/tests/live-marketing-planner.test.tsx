import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { getSavedMarketingPlans } from '../api/marketing-planner.api'
import { MarketingPlannerPage } from '../pages/marketing-planner-page'

vi.mock('../api/marketing-planner.api', () => ({
  getSavedMarketingPlans: vi.fn().mockResolvedValue([]),
}))

beforeEach(async () => {
  await i18n.changeLanguage('en')
  vi.mocked(getSavedMarketingPlans).mockReset().mockResolvedValue([])
})

it('loads only authenticated saved plans and keeps demo-generated plans out of live workspaces', async () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <MarketingPlannerPage businessId="business-1" />
    </QueryClientProvider>,
  )

  expect(await screen.findByText('No marketing plans yet')).toBeVisible()
  expect(screen.getByText(/Demo-generated recommendations are not used/)).toBeVisible()
  expect(screen.queryByText('Cotton T-shirt')).not.toBeInTheDocument()
  expect(getSavedMarketingPlans).toHaveBeenCalledWith('business-1', expect.any(AbortSignal))
})
