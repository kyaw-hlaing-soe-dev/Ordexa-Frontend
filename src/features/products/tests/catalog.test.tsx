import { fireEvent, render, screen, within } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { it, beforeEach, expect, vi } from 'vitest'
import i18n from '@/i18n'
import { InventoryPage } from '../pages/inventory-page'

const client = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }))
vi.mock('@/shared/api/client', () => ({ apiClient: client }))
const warehouse = { id: 'main', name: 'Main', code: 'A', isDefault: true }
beforeEach(async () => {
  await i18n.changeLanguage('en')
  vi.clearAllMocks()
  client.get.mockImplementation(async (path: string) => ({
    data: path.endsWith('/products')
      ? [
          {
            id: 'v1',
            productId: 'p1',
            name: 'Coffee',
            sku: 'CF1',
            price: '3000',
            remaining: 8,
            reorder: 2,
            category: null,
            warehouses: [{ ...warehouse, available: 8, reorder: 2 }],
          },
        ]
      : path.endsWith('/warehouses')
        ? [warehouse]
        : [],
  }))
})

function show(readOnly = false) {
  render(
    <MemoryRouter>
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <InventoryPage businessId="store" readOnly={readOnly} title="Products" menuButton={null} />
      </QueryClientProvider>
    </MemoryRouter>,
  )
}

it('keeps staff read-only, including inside details', async () => {
  show(true)
  fireEvent.click((await screen.findAllByRole('button', { name: 'Details CF1' }))[0])
  expect(
    screen.queryByRole('button', { name: /Adjust stock|Add product|Edit price|Add variant/ }),
  ).toBeNull()
  expect(client.get).toHaveBeenCalledTimes(1)
  expect(client.get).toHaveBeenCalledWith('/businesses/store/products')
})

it('keeps an uncertain adjustment in the form and retries with the same key', async () => {
  client.post
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce({ data: { committed: false } })
    .mockResolvedValueOnce({ data: {} })
  show()
  fireEvent.click((await screen.findAllByRole('button', { name: 'Adjust stock CF1' }))[0])
  const form = within(screen.getByRole('dialog'))
  fireEvent.change(form.getByLabelText('Quantity'), { target: { value: '4' } })
  fireEvent.change(form.getByLabelText('Reason'), { target: { value: 'Delivery' } })
  fireEvent.click(form.getByText('Save'))
  await form.findByRole('alert')
  fireEvent.click(form.getByText('Save'))
  await screen.findByText('Changes saved')
  expect(client.post).toHaveBeenCalledTimes(3)
  expect(client.post.mock.calls[0]).toEqual([
    '/businesses/store/inventory/adjustments',
    { variantId: 'v1', warehouseId: 'main', delta: 4, reason: 'Delivery' },
    { idempotencyKey: expect.any(String) },
  ])
  expect(client.post.mock.calls[1][0]).toContain('/inventory/receipt')
  expect(client.post.mock.calls[2]).toEqual(client.post.mock.calls[0])
})
