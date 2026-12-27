import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { http, HttpResponse, delay } from 'msw'
import i18n from '@/i18n'
import { server } from '../../../../tests/mocks/server'
import { SalesAssistantPage } from '../pages/sales-assistant-page'

const root = '/api/v1/businesses/:businessId'
const configuration = (businessId = 'owner-shop') => ({
  businessId,
  enabled: false,
  acceptsToken: true,
  polling: true,
  credentialsConfigured: true,
  updatedAt: null,
  botUsername: null,
  providerVerified: false,
  status: 'configured_unverified',
})

function mount(shop = 'owner-shop') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } })
  const view = (businessId: string) => (
    <QueryClientProvider client={client}>
      <SalesAssistantPage key={businessId} businessId={businessId} title="Telegram Bot" />
    </QueryClientProvider>
  )
  return { ...render(view(shop)), client, view }
}

beforeEach(async () => {
  await i18n.changeLanguage('en')
  server.use(
    http.get(root + '/sales-assistant/configuration', ({ params }) =>
      HttpResponse.json({ data: configuration(String(params.businessId)) }),
    ),
    http.get(root + '/telegram', () =>
      HttpResponse.json({ data: { enabled: false, paired: false, drafts: [] } }),
    ),
  )
})

it('preserves demo isolation without private requests', async () => {
  const called = vi.fn()
  server.use(
    http.get(root + '/sales-assistant/configuration', () => {
      called()
      return HttpResponse.json({ data: null })
    }),
  )
  mount('demo')
  expect(screen.getByRole('heading', { name: 'Telegram Integration' })).toBeVisible()
  expect(screen.getAllByText('Sign in as a shop owner to set up Telegram.').length).toBeGreaterThan(
    0,
  )
  expect(called).not.toHaveBeenCalled()
})

it('shows server status and checks backend credentials without a token form or payload', async () => {
  let body: unknown
  server.use(
    http.post(root + '/sales-assistant/configuration/check', async ({ request }) => {
      body = await request.json()
      return HttpResponse.json({ data: { state: 'verified', username: 'fixture_bot' } })
    }),
  )
  const { container } = mount()
  expect(await screen.findByText(/Configured.*not verified/)).toBeVisible()
  expect(screen.getByText('owner-shop')).toBeVisible()
  expect(screen.getByText('/api/v1/sales-assistant/webhook')).toBeVisible()
  expect(container.querySelector('input')).toBeNull()
  expect(screen.getByRole('button', { name: 'Enable Telegram orders' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: 'Check connection' }))
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Enable Telegram orders' })).toBeEnabled(),
  )
  expect(body).toEqual({})
  expect(await screen.findByText('No pending Telegram drafts.')).toBeVisible()
})

it('renders loading and explicit empty configuration states', async () => {
  server.use(
    http.get(root + '/sales-assistant/configuration', async () => {
      await delay(50)
      return HttpResponse.json({ data: null })
    }),
  )
  mount()
  expect(screen.getAllByText(/Loading Telegram settings/).length).toBeGreaterThan(0)
  expect((await screen.findAllByText('No Telegram configuration')).length).toBeGreaterThan(0)
})

it('shows a configuration failure and recovers on retry', async () => {
  server.use(
    http.get(
      root + '/sales-assistant/configuration',
      () => new HttpResponse(null, { status: 503 }),
    ),
  )
  mount()
  expect((await screen.findAllByText('Status unavailable')).length).toBeGreaterThan(0)
  server.use(
    http.get(root + '/sales-assistant/configuration', () =>
      HttpResponse.json({ data: configuration() }),
    ),
  )
  fireEvent.click(screen.getAllByRole('button', { name: 'Retry' })[0])
  expect(await screen.findByText(/Configured.*not verified/)).toBeVisible()
})

it('shows pending drafts without claiming order sync, and isolates a new business', async () => {
  server.use(
    http.get(root + '/telegram', ({ params }) =>
      HttpResponse.json({
        data: {
          enabled: false,
          paired: false,
          drafts:
            params.businessId === 'owner-shop'
              ? [
                  {
                    id: 'draft-one',
                    createdAt: '2026-12-27T10:00:00Z',
                    messages: ['private message'],
                  },
                ]
              : [],
        },
      }),
    ),
  )
  const { rerender, view, client } = mount()
  expect(await screen.findByText('draft-one')).toBeVisible()
  expect(screen.getByText('Awaiting order review')).toBeVisible()
  expect(screen.queryByText('private message')).not.toBeInTheDocument()
  rerender(view('second-shop'))
  expect(screen.queryByText('draft-one')).not.toBeInTheDocument()
  expect(await screen.findByText('No pending Telegram drafts.')).toBeVisible()
  expect(client.getQueryData(['businesses', 'second-shop', 'telegram'])).toBeDefined()
})

it('shows activity errors separately and retries', async () => {
  server.use(http.get(root + '/telegram', () => new HttpResponse(null, { status: 403 })))
  mount()
  expect(await screen.findByText('Telegram activity unavailable')).toBeVisible()
  expect(screen.getByText(/Configured.*not verified/)).toBeVisible()
  server.use(
    http.get(root + '/telegram', () =>
      HttpResponse.json({ data: { enabled: false, paired: false, drafts: [] } }),
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
  expect(await screen.findByText('No pending Telegram drafts.')).toBeVisible()
})

it('rejects configuration for another business', async () => {
  server.use(
    http.get(root + '/sales-assistant/configuration', () =>
      HttpResponse.json({ data: configuration('other-shop') }),
    ),
  )
  mount()
  expect((await screen.findAllByText('Status unavailable')).length).toBeGreaterThan(0)
  expect(screen.queryByRole('button', { name: 'Enable Telegram orders' })).not.toBeInTheDocument()
})

it('renders translated Myanmar integration labels', async () => {
  await i18n.changeLanguage('my')
  mount()
  const title = i18n.t('integration.title', { ns: 'salesAssistant' })
  expect(title).toMatch(/[\u1000-\u109f]/)
  expect(screen.getByRole('heading', { name: title })).toBeVisible()
  expect(
    await screen.findByText(i18n.t('integration.configured_unverified', { ns: 'salesAssistant' })),
  ).toBeVisible()
})
