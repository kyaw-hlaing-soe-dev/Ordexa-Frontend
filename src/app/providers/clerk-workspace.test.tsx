import type { ReactNode } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/app/App'
import { queryClient } from '@/shared/api/query-client'
import { server } from '../../../tests/mocks/server'
import { demoSessionFixture } from '../../../tests/mocks/fixtures/session.fixture'

const clerkState = vi.hoisted(() => {
  let state = {
    pending: false,
    isLoaded: true,
    isSignedIn: true,
    userId: 'user_1' as string | null,
    orgId: 'org_1' as string | null,
    orgSlug: 'yangon-apparel' as string | null,
    getToken: async () => 'clerk-test-token' as string | null,
  }
  const listeners = new Set<() => void>()

  return {
    getSnapshot: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    update: (next: Partial<typeof state>) => {
      state = { ...state, ...next }
      listeners.forEach((listener) => listener())
    },
  }
})

vi.mock('@clerk/react', async () => {
  const React = await import('react')
  return {
    ClerkProvider: ({ children }: { children: ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    useClerk: () => ({
      session: clerkState.getSnapshot().pending
        ? { status: 'pending', currentTask: { key: 'choose-organization' } }
        : null,
    }),
    TaskChooseOrganization: () => React.createElement('div', null, 'Choose organization'),
    useAuth: () => React.useSyncExternalStore(clerkState.subscribe, clerkState.getSnapshot),
    SignIn: () => React.createElement('div', { 'data-testid': 'clerk-sign-in' }, 'Sign in'),
    SignUp: () => React.createElement('div', { 'data-testid': 'clerk-sign-up' }, 'Sign up'),
    CreateOrganization: () =>
      React.createElement('div', { 'data-testid': 'clerk-create-organization' }),
    OrganizationSwitcher: () =>
      React.createElement(
        'button',
        {
          type: 'button',
          'aria-label': 'Switch organization',
          onClick: () => clerkState.update({ orgId: 'org_2', orgSlug: 'another-shop' }),
        },
        'Switch organization',
      ),
    UserButton: () =>
      React.createElement(
        'button',
        {
          type: 'button',
          onClick: () =>
            clerkState.update({
              isSignedIn: false,
              userId: null,
              orgId: null,
              orgSlug: null,
            }),
        },
        'Sign out',
      ),
  }
})

describe('Clerk workspace', () => {
  beforeEach(() => {
    queryClient.clear()
    window.localStorage.setItem('landing-language', 'en')
    vi.stubEnv('VITE_CLERK_PUBLISHABLE_KEY', 'pk_test_fake')
    clerkState.update({
      pending: false,
      isLoaded: true,
      isSignedIn: true,
      userId: 'user_1',
      orgId: 'org_1',
      orgSlug: 'yangon-apparel',
    })
  })

  afterEach(() => {
    queryClient.clear()
    vi.unstubAllEnvs()
  })

  it('uses Clerk sign-in and registration routes', async () => {
    clerkState.update({
      isSignedIn: false,
      userId: null,
      orgId: null,
      orgSlug: null,
    })
    const login = render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByTestId('clerk-sign-in')).toBeVisible()
    login.unmount()

    render(
      <MemoryRouter initialEntries={['/register']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByTestId('clerk-sign-up')).toBeVisible()
  })

  it('restores a Clerk session, authenticates the dashboard API, and clears tenant caches on org change and logout', async () => {
    const user = userEvent.setup()
    const authorizationHeaders: string[] = []
    server.use(
      http.post('/api/v1/auth/sync', ({ request }) => {
        authorizationHeaders.push(request.headers.get('authorization') ?? '')
        return HttpResponse.json({
          data: {
            ...demoSessionFixture,
            businesses: demoSessionFixture.businesses.map((b) => ({
              ...b,
              organizationId: 'org_1',
            })),
          },
        })
      }),
      http.get('/api/v1/businesses/:businessId/dashboard', ({ request }) => {
        authorizationHeaders.push(request.headers.get('authorization') ?? '')
        return HttpResponse.json({
          data: {
            period: 'today',
            summary: { sales: '1000', orders: 1, customers: 1 },
            tasks: [],
            stock: [],
            orders: [],
          },
        })
      }),
    )

    render(
      <MemoryRouter initialEntries={['/businesses/22222222-2222-4222-8222-222222222222/dashboard']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByText('1,000 MMK')).toBeVisible()
    expect(authorizationHeaders).toContain('Bearer clerk-test-token')
    expect(
      screen.getByRole('button', { name: 'Switch organization' }).closest('aside'),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sign out' }).closest('aside')).toBeTruthy()
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()

    const tenantCacheKey = ['businesses', 'private-data', 'orders'] as const
    queryClient.setQueryData(tenantCacheKey, ['private'])
    await user.click(screen.getByRole('button', { name: 'Switch organization' }))
    expect(await screen.findByText(/No Ordexa shop is linked to another-shop yet/)).toBeVisible()
    await waitFor(() => expect(queryClient.getQueryData(tenantCacheKey)).toBeUndefined())
    expect(
      authorizationHeaders.filter((header) => header === 'Bearer clerk-test-token'),
    ).toHaveLength(3)

    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(await screen.findByTestId('clerk-sign-in')).toBeVisible()
    await waitFor(() => expect(queryClient.getQueryData(tenantCacheKey)).toBeUndefined())
  })

  it('shows the pending Clerk organization task before workspace sync', async () => {
    clerkState.update({ isSignedIn: false, pending: true, orgId: null })
    render(
      <MemoryRouter initialEntries={['/onboarding']}>
        <App />
      </MemoryRouter>,
    )
    expect(await screen.findByText('Choose organization')).toBeVisible()
    expect(screen.queryByTestId('clerk-sign-in')).toBeNull()
  })

  it('routes a signed-in user without an organization into organization onboarding', async () => {
    clerkState.update({ orgId: null, orgSlug: null })
    server.use(
      http.post('/api/v1/auth/sync', () => HttpResponse.json({ data: demoSessionFixture })),
    )

    render(
      <MemoryRouter initialEntries={['/onboarding']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByTestId('clerk-create-organization')).toBeVisible()
    expect(screen.getByRole('banner')).toContainElement(
      screen.getByRole('button', { name: 'Sign out' }),
    )
  })

  it('keeps demo routes public and provides keyless onboarding guidance', async () => {
    const sync = vi.fn()
    server.use(
      http.post('/api/v1/auth/sync', () => {
        sync()
        return HttpResponse.json({ data: demoSessionFixture })
      }),
    )
    const demo = render(
      <MemoryRouter initialEntries={['/businesses/demo/dashboard']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { name: 'Overview' })).toBeVisible()
    expect(screen.queryByTestId('clerk-sign-in')).not.toBeInTheDocument()
    expect(sync).not.toHaveBeenCalled()
    demo.unmount()

    vi.stubEnv('VITE_CLERK_PUBLISHABLE_KEY', '')
    render(
      <MemoryRouter initialEntries={['/onboarding']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      await screen.findByRole('heading', { name: 'Ordexa is not configured yet' }),
    ).toBeVisible()
  })
})
