import { expect, it, vi } from 'vitest'
import { printValuation, valuationRows, valuationWorkbook } from './valuation'
const item = {
  warehouseId: 'west',
  productId: 'sku',
  sku: '=42',
  productName: '<script>',
  onHand: 0,
  unitPrice: 3,
  valuation: 0,
}
it('keeps literal spreadsheet data and excludes unlisted fields', async () => {
  const data = [{ ...item, privateField: 'excluded' }]
  expect(valuationRows(data)[1]).toEqual(Object.values(item))
  const bytes = await (await valuationWorkbook(data)).toArrayBuffer()
  expect([...new Uint8Array(bytes, 0, 2)]).toEqual([80, 75])
})
it.each([undefined, {}, [null], [{ ...item, valuation: NaN }]])(
  'refuses malformed reports',
  (input) => {
    expect(() => valuationRows(input)).toThrow()
  },
)
it('prints a complete table with literal text and removes the temporary frame', () => {
  const original = document.body.append.bind(document.body)
  let printed = false
  const intercept = vi.spyOn(document.body, 'append').mockImplementation((...nodes) => {
    original(...nodes)
    const frame = nodes[0]
    if (frame instanceof HTMLIFrameElement && frame.contentWindow) {
      frame.contentWindow.print = () => {
        const report = frame.contentDocument!
        expect(report.querySelectorAll('tbody tr')).toHaveLength(501)
        expect(report.querySelector('script')).toBeNull()
        expect(report.body.textContent).toContain('<script>')
        printed = true
      }
    }
  })
  try {
    printValuation(Array(501).fill(item))
  } finally {
    intercept.mockRestore()
  }
  expect(printed).toBe(true)
  expect(document.querySelector('iframe')).toBeNull()
})
