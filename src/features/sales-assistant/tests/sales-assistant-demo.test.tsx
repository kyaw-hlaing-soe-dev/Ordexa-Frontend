import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { checkTelegramBot, getTelegramConfiguration } from '../api/sales-assistant.api'
import { SalesAssistantPage } from '../pages/sales-assistant-page'

vi.mock('../api/sales-assistant.api', () => ({
  getTelegramConfiguration: vi.fn(),
  checkTelegramBot: vi.fn(),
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

  expect(screen.getByText('Sign in as a shop owner to set up Telegram.')).toBeVisible()
  expect(getTelegramConfiguration).not.toHaveBeenCalled()
})

it('clears the session credential and unlocks activation after verification', async () => {
  const shop = 'owner-shop'
  const data = {
    businessId: shop,
    enabled: false,
    acceptsToken: true,
    polling: true,
    credentialsConfigured: false,
    updatedAt: null,
    botUsername: null,
    providerVerified: false,
    status: 'unavailable',
  } as const
  vi.mocked(getTelegramConfiguration)
    .mockResolvedValueOnce(data)
    .mockResolvedValue({
      ...data,
      acceptsToken: false,
      credentialsConfigured: true,
      status: 'disabled',
    })
  vi.mocked(checkTelegramBot).mockResolvedValue({ state: 'verified', username: 'fixture_bot' })
  const client = new QueryClient()
  render(
    <QueryClientProvider client={client}>
      <SalesAssistantPage businessId={shop} title="Telegram Bot" />
    </QueryClientProvider>,
  )
  const input = await screen.findByLabelText('Bot token')
  fireEvent.change(input, { target: { value: 'fixture-secret' } })
  fireEvent.click(screen.getByRole('button', { name: 'Check connection' }))
  expect(input).toHaveValue('')
  expect(checkTelegramBot).toHaveBeenCalledWith(shop, 'fixture-secret')
  expect(await screen.findByRole('button', { name: 'Enable Telegram orders' })).toBeEnabled()
  expect(screen.getByText('@fixture_bot')).toHaveAttribute('href', 'https://t.me/fixture_bot')
  expect(
    JSON.stringify(
      client
        .getQueryCache()
        .getAll()
        .map((q) => q.state),
    ),
  ).not.toContain('fixture-secret')
})
