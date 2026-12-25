import type { SalesOverviewTransaction } from './sales-overview.types'

/** Development-only sample data. Replace with the approved reports API when it exists. */
export const DEV_ONLY_SALES_OVERVIEW_DATA = {
  transactions: [
    {
      orderId: 'ORD-2026-2048',
      createdAt: '2026-12-24T03:20:00.000Z',
      customer: 'Su Myat Noe',
      items: [
        { productName: 'Mandalay Silk Longyi', quantity: 1, lineTotal: 32000 },
        { productName: 'Thanaka Herbal Cream', quantity: 2, lineTotal: 24000 },
      ],
      totalAmount: 57000,
      status: 'Completed',
    },
    {
      orderId: 'ORD-2026-2047',
      createdAt: '2026-12-23T08:10:00.000Z',
      customer: 'Kyaw Zin Htet',
      items: [{ productName: 'Myanmar Arabica Coffee (500g)', quantity: 2, lineTotal: 37000 }],
      totalAmount: 39500,
      status: 'Completed',
    },
    {
      orderId: 'ORD-2026-2046',
      createdAt: '2026-12-22T05:45:00.000Z',
      customer: 'Hnin Wai Lwin',
      items: [{ productName: 'Inle Lotus Scarf', quantity: 1, lineTotal: 24500 }],
      totalAmount: 28000,
      status: 'Completed',
    },
    {
      orderId: 'ORD-2026-2045',
      createdAt: '2026-12-21T10:00:00.000Z',
      customer: 'Aung Thu Ya',
      items: [{ productName: 'Shan Green Tea Pack (250g)', quantity: 3, lineTotal: 25500 }],
      totalAmount: 28500,
      status: 'Completed',
    },
    {
      orderId: 'ORD-2026-2044',
      createdAt: '2026-12-20T06:30:00.000Z',
      customer: 'May Thiri',
      items: [{ productName: 'Mandalay Silk Longyi', quantity: 2, lineTotal: 64000 }],
      totalAmount: 64000,
      status: 'Completed',
    },
    {
      orderId: 'ORD-2026-2043',
      createdAt: '2026-12-19T04:25:00.000Z',
      customer: 'Nyein Chan',
      items: [{ productName: 'Myanmar Arabica Coffee (500g)', quantity: 1, lineTotal: 18500 }],
      totalAmount: 20500,
      status: 'Pending',
    },
    {
      orderId: 'ORD-2026-2042',
      createdAt: '2026-12-18T02:15:00.000Z',
      customer: 'Thandar Aye',
      items: [{ productName: 'Inle Lotus Scarf', quantity: 1, lineTotal: 24500 }],
      totalAmount: 27000,
      status: 'Cancelled',
    },
  ] satisfies SalesOverviewTransaction[],
} as const
