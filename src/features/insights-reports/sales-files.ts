import type { SalesReport, Filter } from './api/sales'
export type Translate = (en: string, my: string) => string
export const money = (amount: string) => BigInt(amount).toLocaleString('en-US') + ' MMK'
export const localTime = (at: string) =>
  new Date(at).toLocaleString('en-GB', { timeZone: 'Asia/Yangon' })
export function labels(t: Translate) {
  return {
    sale: t('Net sale', 'အသားတင်အရောင်း'),
    verify: t('Digital receipt', 'ဒစ်ဂျစ်တယ်ငွေရ'),
    collect: t('Courier collected', 'ပို့သူငွေရ'),
    settle: t('COD received', 'ဆိုင်ငွေရ'),
    refund: t('Refund paid', 'ငွေပြန်အမ်း'),
  }
}
export function metrics(r: SalesReport, t: Translate) {
  return [
    [t('Net sales', 'အသားတင်အရောင်း'), r.sales],
    [t('Delivered orders', 'ပို့ပြီး အော်ဒါ'), String(r.orders)],
    [t('Average order', 'ပျမ်းမျှအော်ဒါတန်ဖိုး'), r.average ?? '—'],
    [t('Refunds paid', 'ပြန်အမ်းငွေ'), r.refunds],
    [t('Delivery fees included', 'ပါဝင်သော ပို့ခ'), r.fees],
    [t('Digital receipts', 'ဒစ်ဂျစ်တယ်ငွေရ'), r.digital],
    [t('COD received', 'ဆိုင်ငွေရ'), r.cod],
    [
      t('Net cash received', 'အသားတင်ရငွေ'),
      String(BigInt(r.digital) + BigInt(r.cod) - BigInt(r.refunds)),
    ],
    [t('Due from customers', 'ဝယ်သူထံမှ ရရန်'), r.customerDue],
    [t('Due from couriers', 'ပို့သူထံမှ ရရန်'), r.courierDue],
  ]
}
export function reportRows(r: SalesReport, f: Filter, t: Translate) {
  const kinds = labels(t)
  return [
    [t('Sales Overview', 'အရောင်းအကျဉ်းချုပ်'), 'MMK', 'Asia/Yangon', localTime(r.generated)],
    [t('Dates', 'ရက်စွဲ'), f.from, f.to],
    [t('Order filter', 'အော်ဒါ စစ်ထုတ်မှု'), f.search],
    [t('Incomplete history', 'မှတ်တမ်း မပြည့်စုံ'), String(r.unknown)],
    ...metrics(r, t),
    [],
    [t('Delivery date', 'ပို့သည့်ရက်'), t('Net sales', 'အသားတင်အရောင်း')],
    ...r.daily.map((d) => [d.date, d.sales]),
    [],
    [t('Top products', 'ရောင်းအားအကောင်းဆုံး'), t('Units', 'အရေအတွက်'), t('Sales', 'အရောင်း')],
    ...r.products.map((p) => [p.name, String(p.units), p.sales]),
  ].concat(
    [[]],
    [
      [
        t('Order ID', 'အော်ဒါနံပါတ်'),
        t('Date', 'ရက်စွဲ'),
        t('Event', 'မှတ်တမ်း'),
        t('Method', 'နည်းလမ်း'),
        t('Amount', 'ပမာဏ'),
      ],
    ],
    r.rows.map((x) => [x.number, localTime(x.at), kinds[x.kind], x.method, x.amount]),
  )
}
const escape = (s: string) =>
  s
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
export function salesCsv(rows: string[][]) {
  return (
    '\uFEFF' +
    rows
      .map((row) =>
        row
          .map((v) => '"' + (/^\s*[=+@-]/.test(v) ? "'" : '') + v.replaceAll('"', '""') + '"')
          .join(','),
      )
      .join('\r\n')
  )
}
export function salesExcel(rows: string[][]) {
  return (
    '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Sales"><Table>' +
    rows
      .map(
        (row) =>
          '<Row>' +
          row.map((v) => '<Cell><Data ss:Type="String">' + escape(v) + '</Data></Cell>').join('') +
          '</Row>',
      )
      .join('') +
    '</Table></Worksheet></Workbook>'
  )
}
export function salesPrint(rows: string[][]) {
  const sections: string[][][] = [[]]
  for (const row of rows) {
    if (row.length) sections[sections.length - 1].push(row)
    else sections.push([])
  }
  const table = (values: string[][]) =>
    '<table><thead><tr>' +
    values[0].map((v) => '<th>' + escape(v) + '</th>').join('') +
    '</tr></thead><tbody>' +
    values
      .slice(1)
      .map((row) => '<tr>' + row.map((v) => '<td>' + escape(v) + '</td>').join('') + '</tr>')
      .join('') +
    '</tbody></table>'
  return (
    '<style>table{width:100%;border-collapse:collapse;margin-bottom:20px;font:14px/1.6 sans-serif}td,th{padding:5px;border-bottom:1px solid #999;overflow-wrap:anywhere;text-align:left}tr{break-inside:avoid}thead{display:table-header-group}</style>' +
    sections
      .filter((group) => group.length)
      .map(table)
      .join('')
  )
}
export function saveReport(rows: string[][], kind: 'csv' | 'excel' | 'print', filter: Filter) {
  if (kind === 'print') {
    const frame = document.createElement('iframe')
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0'
    document.body.append(frame)
    const win = frame.contentWindow!
    const doc = win.document
    doc.body.innerHTML = salesPrint(rows)
    win.onafterprint = () => frame.remove()
    win.focus()
    win.print()
    return
  }
  const csv = kind === 'csv'
  const url = URL.createObjectURL(
    new Blob([csv ? salesCsv(rows) : salesExcel(rows)], {
      type: csv ? 'text/csv;charset=utf-8' : 'application/vnd.ms-excel',
    }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = 'sales-' + filter.from + '-' + filter.to + (csv ? '.csv' : '.xml')
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
