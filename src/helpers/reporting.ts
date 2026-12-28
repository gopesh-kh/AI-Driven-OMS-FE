import { REPORTING } from '../constants/reporting'
export function scopedPath(path: string, warehouse: string, days: number) {
  const params = new URLSearchParams({ [REPORTING.fields.days]: String(days) })
  if (warehouse) {
    params.set(REPORTING.fields.warehouse, warehouse)
  }
  return path + '?' + params.toString()
}
export function downloadReport(content: string, filename: string, mime: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([content], { type: mime }))
  try {
    link.download = filename
    link.click()
  } finally {
    URL.revokeObjectURL(link.href)
  }
}
export function reportRows(rows: Record<string, unknown>[]) {
  const keys = Object.keys(rows[0] ?? {})
  return [
    keys,
    ...rows.map((row) =>
      keys.map((key) => {
        const field = row[key]
        return typeof field === 'number' ? field : String(field ?? '')
      }),
    ),
  ]
}
export function reportCsv(rows: Record<string, unknown>[]) {
  const keys = Object.keys(rows[0] ?? {})
  function field(value: unknown) {
    const text = String(value ?? '')
    const guard = typeof value === 'string' && /^(?:\s*[=+@-]|[\t\r\n])/.test(text) ? "'" : ''
    return '"' + guard + text.replaceAll('"', '""') + '"'
  }
  return [keys, ...rows.map((row) => keys.map((key) => row[key]))]
    .map((row) => row.map(field).join(','))
    .join('\r\n')
}
