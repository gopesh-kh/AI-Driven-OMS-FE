import { expect, it } from 'vitest'
import { buildCsvContent, buildExcelXml, escapeCsvCell, escapeXml } from './tableExport'

it('neutralizes CSV formula injection and escapes commas and quotes', () => {
  expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)")
  expect(escapeCsvCell('hello, "world"')).toBe('"hello, ""world"""')
  expect(buildCsvContent(['Name', 'Qty'], [['Bolt', '12']])).toBe('Name,Qty\r\nBolt,12')
})

it('escapes XML special characters for Excel export', () => {
  expect(escapeXml('<script>&"x"</script>')).toBe('&lt;script&gt;&amp;&quot;x&quot;&lt;/script&gt;')
  const xml = buildExcelXml('Stock', ['SKU', 'Qty'], [['LT-PRO-14', '8']])
  expect(xml).toContain('ss:Name="Stock"')
  expect(xml).toContain('<Data ss:Type="String">LT-PRO-14</Data>')
})
