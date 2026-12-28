import { VALUATION } from '../constants/valuation'
import type { Row } from 'write-excel-file/browser'

export function valuationRows(data: unknown): (string | number)[][] {
  if (!Array.isArray(data)) {
    throw new TypeError()
  }
  const rows = data.map((entry: unknown) => {
    if (!entry || typeof entry !== 'object') {
      throw new TypeError()
    }
    return Object.keys(VALUATION.columns).map((column) => {
      const value: unknown = Reflect.get(entry, column)
      if (typeof value !== 'string' && !(typeof value === 'number' && Number.isFinite(value))) {
        throw new TypeError()
      }
      return value
    })
  })
  return [Object.values(VALUATION.columns), ...rows]
}

export async function valuationWorkbook(data: unknown) {
  return reportWorkbook(valuationRows(data))
}

export async function reportWorkbook(values: (string | number)[][]) {
  const rows: Row[] = values.map((row) =>
    row.map((value) =>
      typeof value === 'number' ? { type: Number, value } : { type: String, value },
    ),
  )
  const { default: write } = await import('write-excel-file/browser')
  return write(rows)
}

export function printValuation(data: unknown) {
  printRows(valuationRows(data), VALUATION.title)
}

export function printRows(rows: (string | number)[][], title: string) {
  const frame = document.createElement('iframe')
  frame.title = title
  frame.hidden = true
  document.body.append(frame)
  try {
    const view = frame.contentWindow
    if (!view) {
      throw new Error()
    }
    view.document.title = title
    const table = view.document.createElement('table')
    table.createCaption().textContent = title
    const head = table.createTHead()
    const body = table.createTBody()
    rows.forEach((values, index) => {
      const row = (index === 0 ? head : body).insertRow()
      for (const value of values) {
        const cell = view.document.createElement(index === 0 ? 'th' : 'td')
        cell.textContent = String(value)
        row.append(cell)
      }
    })
    const style = view.document.createElement('style')
    style.textContent =
      '@page{size:A4 landscape;margin:12mm}table{border-collapse:collapse;width:100%;table-layout:fixed;font:10pt sans-serif}th,td{overflow-wrap:anywhere;padding:4pt;text-align:left;border-bottom:1px solid currentColor}tr{break-inside:avoid}thead{display:table-header-group}'
    view.document.head.append(style)
    view.document.body.append(table)
    view.print()
  } finally {
    frame.remove()
  }
}
