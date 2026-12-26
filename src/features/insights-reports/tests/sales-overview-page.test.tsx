import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { SalesOverviewPage } from '../index'
import { downloadSalesOverviewCsv } from '../sales-overview-export'

vi.mock('../sales-overview-export', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../sales-overview-export')>()
  return { ...actual, downloadSalesOverviewCsv: vi.fn() }
})

function renderSalesOverview(
  search = '?salesRange=custom&salesFrom=2026-12-01&salesTo=2026-12-31',
) {
  return render(
    <MemoryRouter initialEntries={[`/businesses/demo/sales-overview${search}`]}>
      <SalesOverviewPage
        businessId="demo"
        menuButton={<button type="button">Open navigation</button>}
      />
    </MemoryRouter>,
  )
}

beforeEach(async () => {
  vi.clearAllMocks()
  await i18n.changeLanguage('en')
})

afterEach(() => {
  vi.restoreAllMocks()
})

it('renders the selected period across the Sales Overview sections', () => {
  renderSalesOverview()

  expect(screen.getByRole('heading', { level: 1, name: 'Sales Overview' })).toBeVisible()
  expect(screen.getByText('Track your business performance and sales.')).toBeVisible()
  expect(screen.getByText('Development sample data')).toBeVisible()
  expect(screen.getByRole('button', { name: 'Export' })).toBeEnabled()
  expect(screen.getByRole('button', { name: 'Open navigation' })).toBeVisible()
  const overviewDateRange = screen.getByRole('group', { name: 'Date range' })
  expect(within(overviewDateRange).getByRole('button', { name: 'Today' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  expect(within(overviewDateRange).getByRole('button', { name: 'Week' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  expect(within(overviewDateRange).getByRole('button', { name: 'Month' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  expect(within(overviewDateRange).getByRole('button', { name: 'Quarter' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  expect(within(overviewDateRange).getByRole('button', { name: 'Year' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  expect(within(overviewDateRange).getByRole('button', { name: 'Custom' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  const transactionDateRange = screen.getByRole('group', { name: 'Transaction date range' })
  for (const label of ['Today', 'Week', 'Month', 'Year', 'Custom']) {
    expect(within(transactionDateRange).getByRole('button', { name: label })).toBeVisible()
  }
  expect(within(transactionDateRange).queryByRole('button', { name: 'Quarter' })).toBeNull()
  expect(screen.getByLabelText('Start date')).toHaveValue('2026-12-01')
  expect(screen.getByLabelText('End date')).toHaveValue('2026-12-31')

  const metrics = screen.getByRole('region', { name: 'Sales summary' })
  expect(within(metrics).getByText('217,000 MMK')).toBeVisible()
  expect(within(metrics).getByText('5')).toBeVisible()
  expect(within(metrics).getByText('43,400 MMK')).toBeVisible()
  expect(within(metrics).getByText('11')).toBeVisible()

  expect(
    screen.getByRole('img', { name: 'Daily completed sales in the selected date range.' }),
  ).toBeVisible()
  expect(screen.getByRole('heading', { name: 'Top-Selling Products' })).toBeVisible()
  expect(screen.getByRole('heading', { name: 'Order Summary' })).toBeVisible()
  expect(screen.getByText('Completed')).toBeVisible()
  expect(screen.getByText('Pending')).toBeVisible()
  expect(screen.getByText('Cancelled')).toBeVisible()

  const table = screen.getByRole('table')
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((header) => header.textContent),
  ).toEqual(['Order ID', 'Date', 'Customer', 'Items', 'Total Amount'])
  expect(within(table).getAllByRole('row')).toHaveLength(6)
  expect(within(table).queryByText('ORD-2026-2043')).not.toBeInTheDocument()
  expect(within(table).queryByText('ORD-2026-2042')).not.toBeInTheDocument()
})

it('defaults to Month and changes selection from the horizontal date buttons', () => {
  renderSalesOverview('')

  const overviewDateRange = screen.getByRole('group', { name: 'Date range' })
  expect(within(overviewDateRange).getByRole('button', { name: 'Month' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(screen.queryByLabelText('Start date')).not.toBeInTheDocument()
  fireEvent.click(within(overviewDateRange).getByRole('button', { name: 'Custom' }))
  expect(within(overviewDateRange).getByRole('button', { name: 'Custom' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(screen.getByLabelText('Start date')).toBeVisible()
  expect(screen.getByLabelText('End date')).toBeVisible()
})

it('updates the overview when its custom date range changes', () => {
  renderSalesOverview('?salesRange=custom&salesFrom=2026-12-20&salesTo=2026-12-22')

  const metrics = screen.getByRole('region', { name: 'Sales summary' })
  expect(within(metrics).getByText('120,500 MMK')).toBeVisible()
  expect(within(metrics).getByText('3')).toBeVisible()
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(6)
  expect(screen.getByText('Inle Lotus Scarf')).toBeVisible()

  fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-12-21' } })

  expect(within(metrics).getByText('92,500 MMK')).toBeVisible()
  expect(within(metrics).getByText('2')).toBeVisible()
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(6)
  expect(screen.getAllByText(/Inle Lotus Scarf/)).not.toHaveLength(0)
  expect(
    screen.getByRole('img', { name: 'Daily completed sales in the selected date range.' }),
  ).toBeVisible()
})

it('keeps transaction filtering independent from overview metrics', () => {
  renderSalesOverview(
    '?salesRange=custom&salesFrom=2026-12-20&salesTo=2026-12-22&transactionsRange=custom&transactionsFrom=2026-12-20&transactionsTo=2026-12-22',
  )

  const metrics = screen.getByRole('region', { name: 'Sales summary' })
  const tables = screen.getAllByRole('table')
  expect(within(metrics).getByText('120,500 MMK')).toBeVisible()
  expect(within(tables[0]!).getAllByRole('row')).toHaveLength(4)

  const endDateFields = screen.getAllByLabelText('End date')
  fireEvent.change(endDateFields[1]!, { target: { value: '2026-12-21' } })

  expect(within(metrics).getByText('120,500 MMK')).toBeVisible()
  expect(within(tables[0]!).getAllByRole('row')).toHaveLength(3)
})

it('shows empty overview states without changing transaction results', () => {
  renderSalesOverview(
    '?salesRange=custom&salesFrom=2026-01-01&salesTo=2026-01-05&transactionsRange=custom&transactionsFrom=2026-12-01&transactionsTo=2026-12-31',
  )

  const metrics = screen.getByRole('region', { name: 'Sales summary' })
  expect(within(metrics).getAllByText('0 MMK')).toHaveLength(2)
  expect(within(metrics).getAllByText('0')).toHaveLength(2)
  expect(screen.getByRole('heading', { name: 'No sales in this date range' })).toBeVisible()
  expect(screen.getAllByText('No completed product sales in this date range.')).toHaveLength(2)
  expect(screen.getByRole('table')).toBeVisible()
})

it('exports a summary CSV without transaction records', () => {
  renderSalesOverview('?salesRange=custom&salesFrom=2026-12-20&salesTo=2026-12-22')

  fireEvent.click(screen.getByRole('button', { name: 'Export' }))
  fireEvent.click(screen.getByRole('button', { name: 'Export Summary CSV' }))

  const [content, filename] = vi.mocked(downloadSalesOverviewCsv).mock.calls[0] ?? []
  expect(content).toContain('120,500 MMK')
  expect(content).not.toContain('ORD-2026-')
  expect(content).not.toContain('Sales Transactions')
  expect(filename).toBe('sales-overview-2026-12-20-to-2026-12-22.csv')
  expect(screen.getByRole('status')).toHaveTextContent('CSV report downloaded.')
})

it('opens the print-ready filtered report for PDF export, including an empty range', () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
  renderSalesOverview('?salesRange=custom&salesFrom=2026-01-01&salesTo=2026-01-05')

  fireEvent.click(screen.getByRole('button', { name: 'Export' }))
  fireEvent.click(screen.getByRole('button', { name: 'Export PDF' }))

  expect(print).toHaveBeenCalledOnce()
  const printReport = document.querySelector<HTMLElement>('.sales-overview-print-report')!
  expect(printReport).toHaveTextContent('Jan 1, 2026 – Jan 5, 2026')
  expect(printReport).toHaveTextContent('0 MMK')
  expect(printReport).toHaveTextContent('No sales in this date range')
  expect(screen.getByRole('status')).toHaveTextContent('Choose Save as PDF to download.')
})

it('prints the selected summary without Sales Transactions records', () => {
  const print = vi.spyOn(window, 'print').mockImplementation(() => undefined)
  renderSalesOverview('?salesRange=custom&salesFrom=2026-12-20&salesTo=2026-12-22')

  fireEvent.click(screen.getByRole('button', { name: 'Export' }))
  fireEvent.click(screen.getByRole('button', { name: 'Export PDF' }))

  expect(print).toHaveBeenCalledOnce()
  const printReport = document.querySelector<HTMLElement>('.sales-overview-print-report')!
  expect(printReport).toHaveTextContent('Selected date range: Dec 20, 2026 – Dec 22, 2026')
  expect(printReport).not.toHaveTextContent('Sales Transactions')
  expect(printReport).not.toHaveTextContent('ORD-2026-2044')
})

it('exports only the independently filtered completed transactions as item rows', () => {
  renderSalesOverview(
    '?salesRange=custom&salesFrom=2026-12-20&salesTo=2026-12-22&transactionsRange=custom&transactionsFrom=2026-12-20&transactionsTo=2026-12-22',
  )

  fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))

  const [content, filename] = vi.mocked(downloadSalesOverviewCsv).mock.calls[0] ?? []
  expect(content).toContain('ORD-2026-2044,2026-12-20')
  expect(content).toContain('ORD-2026-2045,2026-12-21')
  expect(content).toContain('ORD-2026-2046,2026-12-22')
  expect(content).not.toContain('ORD-2026-2043')
  expect(filename).toBe('sales-transactions-2026-12-20-to-2026-12-22.csv')
  expect(screen.getByRole('status')).toHaveTextContent('Sales transactions CSV downloaded.')
})

it('shows an error if CSV download fails', () => {
  vi.mocked(downloadSalesOverviewCsv).mockImplementationOnce(() => {
    throw new Error('download failed')
  })
  renderSalesOverview()

  fireEvent.click(screen.getByRole('button', { name: 'Export' }))
  fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))

  expect(screen.getByRole('alert')).toHaveTextContent('The report could not be exported.')
})

it('shows an error if the PDF print dialog cannot open', () => {
  vi.spyOn(window, 'print').mockImplementation(() => {
    throw new Error('print unavailable')
  })
  renderSalesOverview()

  fireEvent.click(screen.getByRole('button', { name: 'Export' }))
  fireEvent.click(screen.getByRole('button', { name: 'Export PDF' }))

  expect(screen.getByRole('alert')).toHaveTextContent('The report could not be exported.')
})

it('closes the export options on Escape and clears feedback when the date range changes', () => {
  renderSalesOverview()

  fireEvent.click(screen.getByRole('button', { name: 'Export' }))
  fireEvent.keyDown(screen.getByRole('button', { name: 'Export Summary CSV' }), { key: 'Escape' })
  expect(screen.queryByRole('group', { name: 'Export formats' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Export' })).toHaveFocus()

  fireEvent.click(screen.getByRole('button', { name: 'Export' }))
  fireEvent.click(screen.getByRole('button', { name: 'Export CSV' }))
  expect(screen.getByRole('status')).toHaveTextContent('Sales transactions CSV downloaded.')

  fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-12-30' } })
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

it('shows the Sales Overview labels in Myanmar', async () => {
  await i18n.changeLanguage('my')
  renderSalesOverview()

  expect(screen.getByRole('heading', { level: 1, name: 'အရောင်းအကျဉ်းချုပ်' })).toBeVisible()
  expect(screen.getByLabelText('စတင်ရက်')).toHaveValue('2026-12-01')
  expect(screen.getByLabelText('ပြီးဆုံးရက်')).toHaveValue('2026-12-31')
  expect(screen.getByRole('button', { name: 'ထုတ်ယူရန်' })).toBeEnabled()
  expect(screen.getByRole('button', { name: 'CSV ထုတ်ယူရန်' })).toBeEnabled()
  expect(screen.getByRole('group', { name: 'အရောင်းမှတ်တမ်း ရက်စွဲအပိုင်းအခြား' })).toBeVisible()
  expect(
    within(screen.getByRole('group', { name: 'ရက်စွဲအပိုင်းအခြား' })).getByRole('button', {
      name: 'စိတ်ကြိုက်',
    }),
  ).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('heading', { name: 'အရောင်းလမ်းကြောင်း' })).toBeVisible()
  expect(screen.getByRole('heading', { name: 'အရောင်းမှတ်တမ်းများ' })).toBeVisible()
})
