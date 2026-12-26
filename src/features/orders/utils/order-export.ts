import type { Receipt } from '../api/manual'
import { formatYangonDateTime } from '@/shared/lib/date'
import type { Order } from '../types/order.types'

const EXPORT_HEADERS = [
  'Order ID',
  'Date & Time',
  'Customer Name',
  'Phone',
  'Telegram Username',
  'Delivery Address',
  'Source',
  'Products',
  'Subtotal (MMK)',
  'Discount (MMK)',
  'Delivery Fee (MMK)',
  'Total Amount (MMK)',
  'Order Status',
  'Payment Method',
  'Payment Status',
  'Screenshot Verification',
  'Notes',
]

function orderToRow(order: Order): string[] {
  const workflow = (order as Partial<Receipt>).workflow
  const productsSummary = order.items
    .map((item) => `${item.productName} x${item.quantity}`)
    .join('; ')

  return [
    order.orderNumber,
    formatYangonDateTime(order.createdAt, 'en'),
    order.customerName,
    order.phone,
    order.telegramUsername ?? '',
    order.deliveryAddress ?? '',
    order.source,
    productsSummary,
    String(order.subtotal),
    String(order.discount),
    String(order.deliveryFee),
    String(order.totalAmount),
    workflow?.shipping ?? order.orderStatus,
    order.paymentMethod,
    workflow?.payment ?? order.paymentStatus,
    workflow?.payment === 'paid'
      ? 'Verified'
      : (order.paymentScreenshot?.verificationStatus ?? 'None'),
    order.notes ?? '',
  ]
}

function escapeCsvCell(value: string): string {
  const safe = /^\s*[=+\-@]/.test(value) ? `'${value}` : value
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

export function buildOrdersCsv(orders: Order[]): string {
  const lines = [
    EXPORT_HEADERS.map(escapeCsvCell).join(','),
    ...orders.map((order) => orderToRow(order).map(escapeCsvCell).join(',')),
  ]
  return `\uFEFF${lines.join('\r\n')}`
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function buildOrdersExcelXml(orders: Order[]): string {
  const headerCells = EXPORT_HEADERS.map(
    (h) => `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`,
  ).join('')

  const numericColumns = new Set([8, 9, 10, 11])
  const dataRows = orders
    .map((order) => {
      const cells = orderToRow(order)
        .map((cell, index) => {
          const isNumeric = numericColumns.has(index)
          const type = isNumeric ? 'Number' : 'String'
          return `<Cell><Data ss:Type="${type}">${escapeXml(cell)}</Data></Cell>`
        })
        .join('')
      return `<Row>${cells}</Row>`
    })
    .join('')

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Header">
      <Font ss:Bold="1"/>
      <Interior ss:Color="#EFF6FF" ss:Pattern="Solid"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="Orders">
    <Table>
      <Row>${headerCells}</Row>
      ${dataRows}
    </Table>
  </Worksheet>
</Workbook>`
}

function triggerDownload(content: string, mimeType: string, filename: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

export function downloadOrdersExport(
  orders: Order[],
  format: 'csv' | 'excel',
  scope: 'all' | 'filtered',
): void {
  const dateStamp = new Date().toISOString().slice(0, 10)
  if (format === 'csv') {
    const csv = buildOrdersCsv(orders)
    triggerDownload(csv, 'text/csv;charset=utf-8;', `orders-${scope}-${dateStamp}.csv`)
    return
  }

  const excelXml = buildOrdersExcelXml(orders)
  triggerDownload(
    excelXml,
    'application/vnd.ms-excel;charset=utf-8;',
    `orders-${scope}-${dateStamp}.xls`,
  )
}
