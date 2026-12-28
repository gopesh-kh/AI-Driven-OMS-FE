import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import assert from 'node:assert/strict'
import console from 'node:console'

const server = await createServer({ server: { port: 5291, host: '127.0.0.1', strictPort: true } })
let browser
try {
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage()
  const url = 'http://127.0.0.1:5291/'
  await page.route(url, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<html></html>' }),
  )
  await page.goto(url)
  const count = 501
  const html = await page.evaluate(async (size) => {
    const { printValuation } = await import('/src/services/valuation.ts')
    const body = globalThis.document.body
    const append = body.append.bind(body)
    let markup
    body.append = (frame) => {
      append(frame)
      frame.contentWindow.print = () => {
        markup = frame.contentDocument.documentElement.outerHTML
      }
    }
    printValuation(
      Array.from({ length: size }, (_, index) => ({
        warehouseId: 'A',
        productId: 'Product',
        sku: 'SKU' + String(index).padStart(4, '0'),
        productName: 'Part',
        onHand: 1,
        unitPrice: 2,
        valuation: 2,
      })),
    )
    return markup
  }, count)
  await page.setContent(html)
  const bytes = await page.pdf({ preferCSSPageSize: true })
  const pdf = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise
  const ids = []
  for (let number = 1; number <= pdf.numPages; number++) {
    const sheet = await pdf.getPage(number)
    const content = (await sheet.getTextContent()).items.map((item) => item.str).join(' ')
    assert.match(content, /Warehouse.*SKU/)
    ids.push(...(content.match(/SKU\d{4}/g) ?? []))
  }
  assert.ok(pdf.numPages > 1)
  assert.deepEqual(
    ids,
    Array.from({ length: count }, (_, index) => 'SKU' + String(index).padStart(4, '0')),
  )
  console.log(ids.length, 'rows across', pdf.numPages, 'pages')
} finally {
  await browser?.close()
  await server.close()
}
