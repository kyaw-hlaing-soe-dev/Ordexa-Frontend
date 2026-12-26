import { expect, it } from 'vitest'
import { localTime, money, salesCsv, salesExcel, salesPrint } from '../sales-files'

it('preserves exact MMK amounts and uses Yangon dates at midnight', () => {
  expect(money('9007199254740993')).toBe('9,007,199,254,740,993 MMK')
  expect(localTime('2024-01-31T17:30:00Z')).toContain('01/02/2024')
})

it('exports Unicode and literal spreadsheet cells without executable formulas', () => {
  const row = ['00123', 'အရောင်း & <စာရင်း>', '=2+2', ' @SUM(A1)', 'a,"b"']
  const xml = new DOMParser().parseFromString(salesExcel([row]), 'application/xml')
  expect([...xml.getElementsByTagName('Data')].map((cell) => cell.textContent)).toEqual(row)
  expect(xml.querySelector('parsererror')).toBeNull()
  expect(salesCsv([row])).toContain(`"'=2+2","' @SUM(A1)","a,""b"""`)
})

it('keeps printable section headings and escapes product names even without transactions', () => {
  const print = new DOMParser().parseFromString(
    salesPrint([
      ['Sales', 'MMK'],
      ['Total', '0'],
      [],
      ['Products'],
      ['<img src=x>'],
      [],
      ['ID', 'Date', 'Event', 'Method', 'Amount'],
    ]),
    'text/html',
  )
  expect(print.querySelectorAll('thead')).toHaveLength(3)
  expect(print.querySelector('img')).toBeNull()
  expect(print.body.textContent).toContain('<img src=x>')
  expect(print.querySelector('table:last-child tbody')?.children).toHaveLength(0)
})
