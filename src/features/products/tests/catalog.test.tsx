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

it('previews a count, preserves zero, and sends corrections only on confirmation', async () => {
  show()
  fireEvent.click(await screen.findByRole('button', { name: 'Stock count' }))
  const dialog = within(screen.getByRole('dialog'))
  const snapshot = {
    id: 'count',
    version: 0,
    warehouseId: 'main',
    rows: [
      { variantId: 'v1', sku: 'CF1', name: 'Coffee', current: 8, changed: false, quantity: null },
    ],
  }
  client.post
    .mockResolvedValueOnce({ data: snapshot })
    .mockResolvedValueOnce({ data: { done: true } })
  fireEvent.click(dialog.getByText('Start or resume count'))
  const amount = await dialog.findByLabelText('Counted CF1')
  fireEvent.change(amount, { target: { value: '0' } })
  fireEvent.click(dialog.getByText('Review'))
  expect(client.post).toHaveBeenCalledTimes(1)
  expect(dialog.getByText('-8')).toBeVisible()
  fireEvent.click(dialog.getByText('Confirm count'))
  await screen.findByText('Changes saved')
  expect(client.post.mock.calls[1][1]).toEqual({
    id: 'count',
    action: 'review',
    confirm: true,
    quantities: { v1: 0 },
    version: 0,
  })
})
it('defaults imported matches to skip and requires explicit replacement', async () => {
  show()
  fireEvent.click(await screen.findByRole('button', { name: 'Import file' }))
  const dialog = within(screen.getByRole('dialog'))
  const file = new File(['csv'], 'stock.csv')
  Object.defineProperty(file, 'arrayBuffer', { value: async () => new Uint8Array([65]).buffer })
  client.post
    .mockResolvedValueOnce({
      data: {
        id: 'batch',
        rows: [
          {
            line: 2,
            name: 'Coffee',
            sku: 'CF1',
            variantId: 'v1',
            warehouse: 'MAIN',
            current: 8,
            quantity: 15,
            price: '3000',
            options: [],
          },
        ],
      },
    })
    .mockResolvedValueOnce({ data: { done: true } })
  fireEvent.change(dialog.getByLabelText('Import file'), { target: { files: [file] } })
  const choice = await dialog.findByRole('combobox')
  expect(choice).toHaveValue('skip')
  fireEvent.change(choice, { target: { value: 'replace' } })
  fireEvent.click(dialog.getByRole('button', { name: /Review/ }))
  expect(client.post).toHaveBeenCalledTimes(1)
  fireEvent.click(dialog.getByRole('button', { name: /Confirm import/ }))
  await screen.findByText('Changes saved')
  expect(client.post.mock.calls[1][1]).toEqual({
    action: 'apply',
    id: 'batch',
    choices: ['replace'],
  })
})
