import {
  getOrderById,
  changeDemoOrder,
  listOrders,
  confirmTelegramOrder,
  createManualOrder,
  updateOrderStatus,
} from '../api/orders.api'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { MemoryRouter } from 'react-router'
import { afterEach, vi, beforeEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { createInitialMockOrders } from '../api/mock-orders.data'
import { DEFAULT_ORDER_FILTERS } from '../hooks/use-order-filters'
import { OrdersPage } from '../pages/orders-page'
import { buildOrdersCsv, buildOrdersExcelXml } from '../utils/order-export'
import { computeOrderOverview, filterOrders } from '../utils/order-filters'

import { listDemoOrders, resetDemoOrders } from '../api/orders.demo'

beforeEach(resetDemoOrders)

function renderOrdersPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

  return render(
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/app/demo/orders']}>
          <OrdersPage businessId="demo" />
        </MemoryRouter>
      </QueryClientProvider>
    </I18nextProvider>,
  )
}

describe('Orders utilities', () => {
  it('keeps changes isolated and order numbers unique across deletion, creation and status changes', async () => {
    const filters = { ...DEFAULT_ORDER_FILTERS, datePreset: 'all' as const }
    const business = 'demo'
    const [first] = (await listOrders(business, filters)).orders
    expect(first.paymentScreenshot).toBeUndefined()
    expect((await confirmTelegramOrder(business, first.id)).orderStatus).toBe('Confirmed')
    expect((await updateOrderStatus(business, first.id, 'Processing')).orderStatus).toBe(
      'Processing',
    )
    await changeDemoOrder(business, first.id, 'delete')
    expect((await listOrders(business, filters)).overview.totalOrders).toBe(4)
    expect(await getOrderById(business, first.id)).toBeNull()
    await expect(changeDemoOrder('shop-b', first.id, 'delete')).rejects.toThrow('demo-only')
    expect(listDemoOrders('shop-b')).toHaveLength(5)
    await createManualOrder(business, first)
    const result = await listOrders(business, filters)
    expect(result.overview.totalOrders).toBe(5)
    expect(new Set(result.orders.map((order) => order.orderNumber)).size).toBe(5)
  })

  it('computes overview with In Progress = Confirmed + Processing and Revenue excluding Cancelled', () => {
    const orders = createInitialMockOrders('demo')
    const overview = computeOrderOverview(orders)

    expect(overview.totalOrders).toBe(5)
    expect(overview.pendingOrders).toBe(1)
    expect(overview.inProgressOrders).toBe(2)
    expect(overview.revenue).toBe(57000 + 39500 + 28000 + 26000)
  })

  it('filters orders by search query, source, and status', () => {
    const orders = createInitialMockOrders('demo')
    const filtered = filterOrders(orders, {
      ...DEFAULT_ORDER_FILTERS,
      datePreset: 'all',
      search: 'Su Myat',
      source: 'Telegram Bot',
      orderStatus: 'Pending',
    })

    expect(filtered).toHaveLength(1)
    expect(filtered[0]?.orderNumber).toBe('ORD-2026-1001')
  })

  it('generates UTF-8 BOM CSV and SpreadsheetML Excel XML exports', () => {
    const orders = createInitialMockOrders('demo').slice(0, 1)
    const csv = buildOrdersCsv(orders)
    const xml = buildOrdersExcelXml(orders)

    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv).toContain('ORD-2026-1001')
    expect(xml).toContain('<Workbook')
    expect(xml).toContain('ORD-2026-1001')
  })
})

describe('OrdersPage integration', () => {
  afterEach(() => {
    vi.useRealTimers()
  })
  beforeEach(async () => {
    vi.setSystemTime(new Date(2026, 11, 15, 12))
    await i18n.changeLanguage('en')
  })

  it('renders overview cards, filters, and order list, and opens details drawer', async () => {
    const user = userEvent.setup()
    renderOrdersPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument()
    expect(screen.getByText('Total Orders')).toBeInTheDocument()
    expect(screen.getByText('Pending Orders')).toBeInTheDocument()
    expect(screen.getByText('In Progress Orders')).toBeInTheDocument()
    expect(screen.getByText('Revenue')).toBeInTheDocument()

    const orderMatches = await screen.findAllByText('ORD-2026-1001')
    const table = within(screen.getByRole('table'))
    expect(table.getAllByRole('columnheader')).toHaveLength(7)
    expect(table.queryByRole('columnheader', { name: /Screenshot|Confirm|Slip/ })).toBeNull()
    const cell = table.getByRole('button', { name: 'Confirm ORD-2026-1001' }).closest('td')!
    expect(
      within(cell)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(
      ['Confirm', 'View details', 'Edit', 'Delete'].map((action) => action + ' ORD-2026-1001'),
    )
    expect(screen.queryByText('@sumyatnoe')).toBeNull()
    expect(screen.queryByText('09784512390')).toBeNull()
    expect(screen.queryByRole('columnheader', { name: 'Payment Method' })).toBeNull()
    expect(orderMatches.length).toBeGreaterThan(0)

    await user.click(screen.getAllByRole('button', { name: 'View details ORD-2026-1001' })[0])

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Order Information')).toBeInTheDocument()
    expect(within(dialog).getByText('Payment Screenshot')).toBeInTheDocument()
    expect(within(dialog).getByText('Order History')).toBeInTheDocument()
  })

  it('verifies payment screenshot without changing Payment Status from Prepaid/COD', async () => {
    const user = userEvent.setup()
    renderOrdersPage()

    await screen.findAllByText('ORD-2026-1001')
    await user.click(screen.getAllByRole('button', { name: 'View details ORD-2026-1001' })[0])

    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Upload photo' }))
    const file = new File(['photo'], 'receipt.png', { type: 'image/png' })
    await user.upload(await screen.findByLabelText(/Upload photo/, { selector: 'input' }), file)
    expect(await screen.findByRole('img', { name: /ORD-2026-1001/ })).toHaveAttribute(
      'src',
      expect.stringContaining('data:image/png'),
    )
    await user.click(screen.getByRole('button', { name: 'Verify Payment' }))

    expect(
      await screen.findByText('Payment screenshot for ORD-2026-1001 marked as Verified.'),
    ).toBeInTheDocument()
    expect((await getOrderById('demo', 'ord-1001'))?.paymentStatus).toBe('Prepaid')
    await user.click(screen.getByRole('button', { name: 'Delete photo' }))
    expect(await screen.findByLabelText(/Upload photo/, { selector: 'input' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /ORD-2026-1001/ })).toBeNull()
  })
  it('saves changed products and quantities and recalculates totals after adding and removing lines', async () => {
    const user = userEvent.setup()
    renderOrdersPage()
    const edit = async () =>
      user.click((await screen.findAllByRole('button', { name: 'Edit ORD-2026-1001' }))[0])
    await edit()
    const dialog = within(screen.getByRole('dialog'))
    await user.selectOptions(dialog.getAllByRole('combobox')[0], 'prod-4')
    const qty = dialog.getAllByLabelText('Qty')[0]
    await user.clear(qty)
    await user.type(qty, '3')
    await user.click(dialog.getByRole('button', { name: 'Add Product' }))
    await user.click(dialog.getAllByRole('button', { name: 'Remove product' })[1])
    await user.click(dialog.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(await getOrderById('demo', 'ord-1001')).toMatchObject({
      items: [
        { productId: 'prod-4', quantity: 3, lineTotal: 73500 },
        { productId: 'prod-1', quantity: 1, lineTotal: 8500 },
      ],
      subtotal: 82000,
      totalAmount: 83000,
      discount: 2000,
      deliveryFee: 3000,
    })
    await edit()
    expect(screen.getAllByRole('combobox')[0]).toHaveValue('prod-4')
    expect(screen.getAllByLabelText('Qty')[0]).toHaveValue(3)
  })
  it('edits an order, cancels deletion and then confirms deletion', async () => {
    const user = userEvent.setup()
    renderOrdersPage()
    const click = async (name: string) =>
      user.click((await screen.findAllByRole('button', { name }))[0])
    await click('Edit ORD-2026-1001')
    const input = screen.getByLabelText('Customer Name')
    await user.clear(input)
    await user.type(input, 'Edited customer')
    await click('Save')
    await screen.findAllByText('Edited customer')
    await click('Delete ORD-2026-1001')
    await click('Cancel')
    await click('Delete ORD-2026-1001')
    await click('Delete')
    await waitFor(() => expect(screen.queryAllByText('ORD-2026-1001')).toHaveLength(0))
    expect(screen.getAllByText('ORD-2026-1002').length).toBeGreaterThan(0)
  })
})
