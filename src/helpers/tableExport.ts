const FORMULA_PREFIX = /^[=+\-@\t\r]/

export function sanitizeCell(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value)
  return FORMULA_PREFIX.test(text) ? `'${text}` : text
}

export function escapeCsvCell(value: unknown): string {
  const safe = sanitizeCell(value)
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replaceAll('"', '""')}"`
  }
  return safe
}

export function escapeXml(value: unknown): string {
  return sanitizeCell(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

export function buildCsvContent(headers: readonly string[], rows: readonly string[][]): string {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ]
  return lines.join('\r\n')
}

export function buildExcelXml(
  title: string,
  headers: readonly string[],
  rows: readonly string[][],
): string {
  const sheetName = escapeXml(title.slice(0, 31) || 'Data')
  const headerCells = headers
    .map((header) => `<Cell><Data ss:Type="String">${escapeXml(header)}</Data></Cell>`)
    .join('')
  const bodyRows = rows
    .map(
      (row) =>
        `<Row>${row
          .map((cell) => `<Cell><Data ss:Type="String">${escapeXml(cell)}</Data></Cell>`)
          .join('')}</Row>`,
    )
    .join('')

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="${sheetName}">
  <Table>
   <Row>${headerCells}</Row>
   ${bodyRows}
  </Table>
 </Worksheet>
</Workbook>`
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function exportRowsAsCsv(
  headers: readonly string[],
  rows: readonly string[][],
  baseName: string,
) {
  const safeName = baseName.toLowerCase().replace(/[^a-z0-9-]+/g, '-') || 'export'
  triggerDownload(buildCsvContent(headers, rows), `${safeName}.csv`, 'text/csv;charset=utf-8;')
}

export function exportRowsAsExcel(
  headers: readonly string[],
  rows: readonly string[][],
  baseName: string,
) {
  const safeName = baseName.toLowerCase().replace(/[^a-z0-9-]+/g, '-') || 'export'
  triggerDownload(
    buildExcelXml(baseName, headers, rows),
    `${safeName}.xls`,
    'application/vnd.ms-excel;charset=utf-8;',
  )
}

export function exportRowsAsPdf(
  headers: readonly string[],
  rows: readonly string[][],
  title: string,
): boolean {
  const popup = window.open('', '_blank', 'width=960,height=720')
  if (!popup) {
    return false
  }

  const doc = popup.document
  doc.title = title
  doc.body.style.fontFamily = 'Inter, Noto Sans Devanagari, Segoe UI, Arial, sans-serif'
  doc.body.style.margin = '24px'
  doc.body.style.color = '#0f172a'

  const headerBar = doc.createElement('div')
  headerBar.style.display = 'flex'
  headerBar.style.alignItems = 'center'
  headerBar.style.justifyContent = 'space-between'
  headerBar.style.marginBottom = '16px'

  const heading = doc.createElement('h1')
  heading.textContent = title
  heading.style.fontSize = '20px'
  heading.style.margin = '0'

  const printBtn = doc.createElement('button')
  printBtn.type = 'button'
  printBtn.textContent = 'Save as PDF / Print'
  printBtn.style.padding = '8px 14px'
  printBtn.style.borderRadius = '8px'
  printBtn.style.border = '1px solid #cbd5e1'
  printBtn.style.background = '#f8fafc'
  printBtn.style.cursor = 'pointer'
  printBtn.onclick = () => popup.print()

  const style = doc.createElement('style')
  style.textContent = '@media print { button { display: none !important; } }'
  doc.head.appendChild(style)

  headerBar.appendChild(heading)
  headerBar.appendChild(printBtn)

  const table = doc.createElement('table')
  table.style.width = '100%'
  table.style.borderCollapse = 'collapse'
  table.style.fontSize = '12px'

  const thead = doc.createElement('thead')
  const headRow = doc.createElement('tr')
  for (const header of headers) {
    const th = doc.createElement('th')
    th.textContent = header
    th.style.border = '1px solid #cbd5e1'
    th.style.padding = '8px 10px'
    th.style.textAlign = 'left'
    th.style.background = '#f1f5f9'
    headRow.appendChild(th)
  }
  thead.appendChild(headRow)
  table.appendChild(thead)

  const tbody = doc.createElement('tbody')
  for (const row of rows) {
    const tr = doc.createElement('tr')
    for (const value of row) {
      const td = doc.createElement('td')
      td.textContent = value
      td.style.border = '1px solid #cbd5e1'
      td.style.padding = '7px 10px'
      tr.appendChild(td)
    }
    tbody.appendChild(tr)
  }
  table.appendChild(tbody)

  doc.body.appendChild(headerBar)
  doc.body.appendChild(table)
  popup.focus()
  setTimeout(() => popup.print(), 150)
  return true
}
