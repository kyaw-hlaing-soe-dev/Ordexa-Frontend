import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { getTelegramConfiguration } from '../api/sales-assistant.api'
import { SalesAssistantPage } from '../pages/sales-assistant-page'

vi.mock('../api/sales-assistant.api', () => ({
  getTelegramConfiguration: vi.fn(),
  updateTelegramConfiguration: vi.fn(),
}))

beforeEach(async () => {
  await i18n.changeLanguage('en')
})

it('preserves the demo route without contacting Telegram configuration', () => {
  const queryClient = new QueryClient()
  render(
    <QueryClientProvider client={queryClient}>
      <SalesAssistantPage businessId="demo" title="Telegram Bot" />
    </QueryClientProvider>,
  )

  expect(
    screen.getByText('Demo mode is preserved. No Telegram provider or webhook is contacted.'),
  ).toBeVisible()
  expect(getTelegramConfiguration).not.toHaveBeenCalled()
})
