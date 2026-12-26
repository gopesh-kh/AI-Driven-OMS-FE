import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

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
  try {
    const safeName = title.toLowerCase().replace(/[^a-z0-9-]+/g, '-') || 'export'
    const orientation = headers.length > 5 ? 'landscape' : 'portrait'
    const doc = new jsPDF({ orientation, unit: 'pt', format: 'a4' })
    doc.setFontSize(14)
    doc.text(title, 36, 36)
    autoTable(doc, {
      startY: 50,
      head: [headers.map((header) => String(header))],
      body: rows.map((row) => row.map((cell) => sanitizeCell(cell))),
      styles: { fontSize: 9, cellPadding: 5 },
      headStyles: { fillColor: [67, 56, 202], textColor: 255 },
      margin: { left: 36, right: 36 },
    })
    doc.save(`${safeName}.pdf`)
    return true
  } catch {
    return false
  }
}
