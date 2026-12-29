import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, beforeEach } from 'vitest'
import App from '@/app/App'

describe('DashboardLayout workspace navigation', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('renders the demo dashboard in Myanmar by default and switches to English', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/businesses/demo/dashboard']}>
        <App />
      </MemoryRouter>,
    )

    expect(await screen.findByRole('heading', { level: 1, name: 'ခြုံငုံသုံးသပ်ချက်' })).toBeInTheDocument()

    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'ဆက်တင်များ' }))
    await user.click(await screen.findByRole('radio', { name: /English/ }))
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
  })

  it('navigates between demo workspace modules with a collapsible desktop sidebar', async () => {
    window.localStorage.setItem('landing-language', 'en')
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/businesses/demo/dashboard']}>
        <App />
      </MemoryRouter>,
    )

    await screen.findByRole('complementary')
    expect(
      screen.queryByRole('link', { name: /point of sale|^inventory$/i }),
    ).not.toBeInTheDocument()
    for (const title of ['Overview', 'Sales & Operations', 'Insights & Reports', 'Management']) {
      expect(screen.getAllByRole('heading', { name: title })[0]).toBeVisible()
    }
    await user.click(screen.getAllByRole('link', { name: 'Sales Overview' })[0])
    expect(await screen.findByRole('heading', { level: 1, name: 'Sales Overview' })).toBeVisible()
    await user.click(screen.getAllByRole('link', { name: 'Telegram Bot' })[0])
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Telegram Bot' }),
    ).toBeInTheDocument()
    await user.click(screen.getAllByRole('link', { name: 'Products & Inventory' })[0])
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Products & Inventory' }),
    ).toBeInTheDocument()

    expect(screen.queryByText(/demo shop|^MMK$/i)).not.toBeInTheDocument()
    const sidebar = screen.getByRole('complementary')
    expect(sidebar.querySelector('.odexa-logo')).toHaveAttribute('viewBox', '0 0 100 100')
    const toggle = within(sidebar).getByRole('button', { name: 'Toggle sidebar' })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('opens Sales Overview from the Insights & Reports sidebar', async () => {
    window.localStorage.setItem('landing-language', 'en')
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/businesses/demo/dashboard']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(
      within(await screen.findByRole('complementary')).getByRole('link', {
        name: 'Sales Overview',
      }),
    )

    expect(await screen.findByRole('heading', { level: 1, name: 'Sales Overview' })).toBeVisible()
  })

  it('opens the combined products page for inventory bookmarks', async () => {
    window.localStorage.setItem('landing-language', 'en')
    render(
      <MemoryRouter initialEntries={['/businesses/demo/inventory']}>
        <App />
      </MemoryRouter>,
    )
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Products & Inventory' }),
    ).toBeVisible()
  })

  it('opens the orders page from workspace navigation', async () => {
    window.localStorage.setItem('landing-language', 'en')
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/businesses/demo/dashboard']}>
        <App />
      </MemoryRouter>,
    )

    await user.click(screen.getAllByRole('link', { name: 'Orders' })[0])

    expect(await screen.findByRole('heading', { level: 1, name: 'Orders' })).toBeVisible()
  })

  it('opens the business profile form from workspace navigation', async () => {
    window.localStorage.setItem('landing-language', 'en')
    const user = userEvent.setup()
    const router = createMemoryRouter([{ path: '*', element: <App /> }], {
      initialEntries: ['/businesses/demo/dashboard'],
    })
    render(<RouterProvider router={router} />)

    await user.click(screen.getAllByRole('link', { name: 'Business Profile' })[0])

    expect(await screen.findByRole('group', { name: 'Business Profile' })).toBeVisible()
  })

  it('renders unavailable page for unknown business or module', async () => {
    window.localStorage.setItem('landing-language', 'en')
    render(
      <MemoryRouter initialEntries={['/businesses/demo/unknown-module']}>
        <App />
      </MemoryRouter>,
    )

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page unavailable' }),
    ).toBeInTheDocument()
  })
})
