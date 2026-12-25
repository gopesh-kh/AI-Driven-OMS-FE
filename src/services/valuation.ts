import { VALUATION } from '../constants/valuation'
import type { Row } from 'write-excel-file/browser'

export function valuationRows(data: unknown): (string | number)[][] {
  if (!Array.isArray(data)) throw new TypeError()
  const rows = data.map((entry: unknown) => {
    if (!entry || typeof entry !== 'object') throw new TypeError()
    return Object.keys(VALUATION.columns).map((column) => {
      const value: unknown = Reflect.get(entry, column)
      if (typeof value !== 'string' && !(typeof value === 'number' && Number.isFinite(value)))
        throw new TypeError()
      return value
    })
  })
  return [Object.values(VALUATION.columns), ...rows]
}

export async function valuationWorkbook(data: unknown) {
  const rows: Row[] = valuationRows(data).map((row) =>
    row.map((value) =>
      typeof value === 'number' ? { type: Number, value } : { type: String, value },
    ),
  )
  const { default: write } = await import('write-excel-file/browser')
  return write(rows)
}

export function printValuation(data: unknown) {
  const rows = valuationRows(data)
  const frame = document.createElement('iframe')
  frame.title = VALUATION.title
  frame.hidden = true
  document.body.append(frame)
  try {
    const view = frame.contentWindow
    if (!view) throw new Error()
    view.document.title = VALUATION.title
    const table = view.document.createElement('table')
    table.createCaption().textContent = VALUATION.title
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
    view.document.body.append(table)
    view.print()
  } finally {
    frame.remove()
  }
}
