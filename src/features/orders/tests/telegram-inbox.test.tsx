import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '../../../../tests/mocks/server'
import { manualApi, type Receipt } from '../api/manual'
import { TelegramInbox } from '../components/telegram-inbox'
import { createInitialMockOrders } from '../api/mock-orders.data'
import { formatMmk } from '@/shared/lib/currency'

it('recognizes the existing intake marker without changing status or parsed details', async () => {
  const order = {
    ...createInitialMockOrders('shop-a')[0],
    source: 'Manual',
    workflow: { source: 'TELEGRAM', payment: 'due' },
  }
  server.use(http.get('*/businesses/shop-a/orders', () => HttpResponse.json({ data: [order] })))
  const [result] = await manualApi('shop-a').orders(false)
  expect(result).toEqual({ ...order, source: 'Telegram Bot' })
})

it.each(['en', 'my'])(
  'opens pending drafts and preserves access to recorded orders (%s)',
  async (language) => {
    const draft = {
      id: 'draft-a',
      messages: ['Name: Draft Buyer', 'Phone: 09123456789', 'BOOK x2'],
      createdAt: '2026-12-27',
    }
    server.use(
      http.get('*/businesses/shop-a/telegram', () =>
        HttpResponse.json({ data: { enabled: true, paired: true, drafts: [draft] } }),
      ),
    )
    const t = (en: string, my: string) => (language === 'my' ? my : en)
    const base = createInitialMockOrders('shop-a')[0]
    const orders = ['Confirmed', 'Pending'].map((orderStatus, index) => ({
      ...base,
      id: String(index),
      orderNumber: String(index),
      customerName: 'Saved Buyer ' + index,
      phone: '09987654321',
      source: 'Telegram Bot',
      orderStatus,
      workflow: { payment: 'due' },
    })) as Receipt[]
    const viewOrder = vi.fn(),
      review = vi.fn()
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const ui = render(
      <QueryClientProvider client={client}>
        <TelegramInbox
          shop="shop-a"
          t={t}
          orders={orders}
          products={[{ id: 'book', name: 'Book', sku: 'BOOK', price: '1000', remaining: 5 }]}
          viewOrder={viewOrder}
          review={review}
        />
      </QueryClientProvider>,
    )
    expect(await screen.findByText(t('Confirmed', 'အတည်ပြုပြီး'))).toBeVisible()
    expect(screen.getByText(t('Pending review', 'စစ်ဆေးရန် စောင့်ဆိုင်းဆဲ'))).toBeVisible()
    expect(screen.getByText('Saved Buyer 0 · 09987654321')).toBeVisible()
    expect(
      screen.getAllByText(t('Total', 'စုစုပေါင်း') + ' · ' + formatMmk(base.totalAmount))[0],
    ).toBeVisible()
    expect(
      screen.getAllByText(base.items[0].productName + ' × ' + base.items[0].quantity)[0],
    ).toBeVisible()
    const user = userEvent.setup()
    await user.click(screen.getAllByRole('button', { name: t('View order', 'အော်ဒါကြည့်ရန်') })[0])
    expect(viewOrder).toHaveBeenCalledWith('0')
    const summary = await screen.findByText(/\(1\)/)
    expect(summary.closest('details')).toHaveAttribute('open')
    await user.click(summary)
    expect(summary.closest('details')).not.toHaveAttribute('open')
    await user.click(summary)
    expect(screen.getByText('Draft Buyer · 09123456789')).toBeVisible()
    expect(screen.getByText('Book × 2')).toBeVisible()
    await user.click(screen.getByRole('button', { name: t('Review', 'စစ်ဆေးရန်') }))
    expect(review).toHaveBeenCalledWith(draft)
    ui.unmount()
    client.clear()
  },
)
