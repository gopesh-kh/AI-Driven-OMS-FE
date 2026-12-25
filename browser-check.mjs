import { chromium } from 'playwright-core'
import axe from 'axe-core'
import { createServer } from 'vite'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { resolve } from 'node:path'
import process from 'node:process'
import assert from 'node:assert/strict'
import console from 'node:console'

const root = resolve('../AI-Driven-OMS-BE')
const suffix = randomUUID().replaceAll('-', '')
const connection = (name) =>
  String.raw`Server=(localdb)\MSSQLLocalDB;Database=OmsBrowser${name}${suffix};Integrated Security=True;TrustServerCertificate=True`
const api = 'http://127.0.0.1:5287'
const env = {
  ...process.env,
  ASPNETCORE_ENVIRONMENT: 'Local',
  DOTNET_ENVIRONMENT: 'Local',
  ASPNETCORE_URLS: api,
  ConnectionStrings__Inventory: connection('Inventory'),
  ConnectionStrings__Accounts: connection('Accounts'),
}
const options = { cwd: root, env, windowsHide: true, stdio: 'pipe' }
const password = randomUUID() + '!Aa2'
const dll = 'bin/Release/net10.0/Inventory.Api.dll'
const fixtureNames = ['Inventory', 'Accounts']
let browser, server, backend
try {
  for (const name of fixtureNames) {
    console.log('Migrating isolated', name)
    execFileSync(
      'dotnet',
      [
        'ef',
        'database',
        'update',
        '--context',
        name + 'Context',
        '--project',
        'Inventory.Api',
        '--configuration',
        'Release',
        '--no-build',
        '--connection',
        connection(name),
      ],
      options,
    )
  }
  options.cwd = resolve(root, 'Inventory.Api')
  execFileSync('dotnet', [dll, '--init-admin'], { ...options, input: password + '\n' })
  backend = spawn('dotnet', [dll], { ...options, stdio: 'ignore' })

  for (let attempt = 0; attempt < 80; attempt++) {
    if (backend.exitCode !== null) throw new Error('Test API exited')
    const response = await globalThis.fetch(api + '/api/v1/health').catch(() => null)
    if (response?.ok) break
    await delay(500)
  }
  assert.equal(backend.exitCode, null)
  process.env.API_TARGET = api
  server = await createServer({ server: { host: '127.0.0.1', port: 5288, strictPort: true } })
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  page.setDefaultTimeout(15000)
  const issues = new Set()
  async function inspect(label) {
    assert.equal(
      await page.evaluate(
        () => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth,
      ),
      true,
      label,
    )
    const violations = await page.evaluate(async () =>
      (await globalThis.axe.run()).violations
        .filter((issue) => ['critical', 'serious'].includes(issue.impact))
        .map(
          (issue) =>
            issue.id +
            ' ' +
            issue.nodes
              .map((node) => node.target.join(' ') + ' ' + node.failureSummary)
              .join(' / '),
        ),
    )
    for (const issue of violations) issues.add(label + ' ' + issue)
    console.log(label, violations.length, 'serious or critical accessibility findings')
  }
  await page.goto('http://127.0.0.1:5288')
  await page.locator('input[name=username]').waitFor()
  await page.addScriptTag({ content: axe.source })
  await page.waitForLoadState('networkidle')
  await inspect('login')
  await page.locator('input[name=username]').fill('admin')
  await page.locator('input[name=password]').fill(password)
  const login = page.waitForResponse((response) => response.url().endsWith('/auth/login'))
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  assert.equal((await login).status(), 200)
  await page.locator('main#main-content').waitFor()
  await page.waitForLoadState('networkidle')
  await inspect('desktop')
  await page.getByRole('button', { name: 'Open AI Assistant', exact: true }).first().click()
  await page.getByRole('button', { name: 'Give me a demand forecast summary' }).click()
  await page
    .getByText('Insufficient shipment history for a demand estimate.', { exact: true })
    .waitFor()
  await inspect('forecast')
  await page.getByRole('button', { name: 'Close AI Assistant', exact: true }).first().click()
  await page.getByRole('button', { name: 'Dark mode', exact: true }).first().click()
  await page.waitForSelector('html.dark')
  await delay(350)
  await inspect('dark')
  await page.getByRole('button', { name: 'Light mode', exact: true }).first().click()
  await delay(350)
  await page.setViewportSize({ width: 390, height: 844 })
  await inspect('mobile')
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.getByRole('button', { name: 'Approvals & Reports' }).click()
  await page.getByRole('link', { name: 'Valuation report', exact: true }).click()
  for (const extension of ['csv', 'xlsx']) {
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Download ' + extension.toUpperCase() }).click()
    const file = await download
    assert.equal(file.suggestedFilename(), 'valuation.' + extension)
    assert.equal(await file.failure(), null)
  }
  await inspect('valuation')
  await page.setViewportSize({ width: 390, height: 844 })
  await inspect('mobile valuation')
  assert.deepEqual([...issues], [])
} finally {
  await browser?.close()
  await server?.close()
  if (backend && backend.exitCode === null) {
    const done = once(backend, 'exit')
    backend.kill()
    await done
  }
  for (const name of fixtureNames) {
    const database = `OmsBrowser${name}${suffix}`
    assert.match(database, /^OmsBrowser(?:Inventory|Accounts)[a-f0-9]{32}$/)
    execFileSync(
      'sqlcmd',
      [
        '-S',
        String.raw`(localdb)\MSSQLLocalDB`,
        '-E',
        '-C',
        '-d',
        'master',
        '-b',
        '-Q',
        `DROP DATABASE IF EXISTS [${database}]`,
      ],
      options,
    )
  }
}
