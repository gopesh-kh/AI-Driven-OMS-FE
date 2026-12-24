import { afterEach, expect, it, vi } from 'vitest'
import { HealthClient } from './health'
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
it.each([
  [200, 'Connected'],
  [503, 'Database unavailable'],
] as const)('reports HTTP %s', async (status, expected) => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(Response.json({ databaseConnected: true }, { status })),
  )
  expect(await new HealthClient().check(new AbortController().signal)).toBe(expected)
})

it('reports one warning per outage and one recovery without exposing request details', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  const info = vi.spyOn(console, 'info').mockImplementation(() => {})
  const failure = Response.json({ secret: 'private-value' }, { status: 502 })
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(failure)
      .mockResolvedValueOnce(failure)
      .mockResolvedValue(Response.json({ databaseConnected: true })),
  )
  const client = new HealthClient()
  const { signal } = new AbortController()
  expect(await client.check(signal)).toContain('API unavailable')
  await client.check(signal)
  expect(warn).toHaveBeenCalledTimes(1)
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('502'))
  expect(JSON.stringify(warn.mock.calls)).not.toContain('private-value')
  expect(await client.check(signal)).toBe('Connected')
  expect(info).toHaveBeenCalledTimes(1)
})
