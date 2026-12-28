import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { AiAssistant } from '../components/AiAssistant'
import { AI_COPY } from '../constants/ai'
import { REPORTING } from '../constants/reporting'
import { InsightContext } from '../hooks/usePinnedInsight'
import { Identity } from '../components/Identity'
import { ThemeSwitch } from '../components/ThemeSwitch'
import { makeStore } from '../redux/store'
import { setAccessToken } from '../redux/slices/authSlice'
import { inventoryApi } from './api'
import { authApi, extractRtkErrorMessage } from './authApi'
import { COPY } from '../constants/copy'
import { actions } from './operations'
import { THEME_CONFIG } from '../constants/theme'

it('downloads CSV as text using an authenticated request', async () => {
  const store = makeStore()
  store.dispatch(setAccessToken('test-access'))
  const sample = 'sku,price\\nSKU1,5'
  send.mockResolvedValueOnce(new Response(sample))
  const result = await store.dispatch(inventoryApi.endpoints.valuationCsv.initiate()).unwrap()
  expect(result).toBe(sample)
  const [request] = send.mock.calls[0]!
  expect(request.url).toContain('/api/v1/reports/valuation/export')
  expect(request.headers.get('authorization')).toBe('Bearer test-access')
})

it('restricts recovery and approval actions to the administrator', () => {
  for (const path of ['auth/admin-reset', 'counts/:id/approve', 'transfers/:id/approve']) {
    expect(actions.find((action) => action.path === path)?.roles).toEqual([])
  }
})

it('validates questions, pins a scoped response and clears it when the horizon changes', async () => {
  const pin = vi.fn()
  send.mockResolvedValueOnce(Response.json([]))
  const answer = {
    intent: 'demand-forecast',
    source: 'local',
    answer: 'Scoped result',
    insights: [
      { label: 'A', value: '6', detail: 'Measured', backtestErrorUnits: 0 },
      { label: 'B', value: '1', detail: 'Sparse', backtestErrorUnits: null },
    ],
  }
  send.mockResolvedValueOnce(Response.json(answer))
  render(
    <Provider store={makeStore()}>
      <InsightContext.Provider value={{ pin, pinned: null }}>
        <AiAssistant />
      </InsightContext.Provider>
    </Provider>,
  )
  const input = screen.getByLabelText(AI_COPY.inputLabel)
  const ask = screen.getByRole('button', { name: AI_COPY.askButton })
  for (const question of [' ', 'a'.repeat(401)]) {
    fireEvent.change(input, { target: { value: question } })
    fireEvent.click(ask)
    await screen.findByRole('alert')
    expect(input.getAttribute('aria-invalid')).toBe('true')
  }
  expect(send).toHaveBeenCalledTimes(1)
  fireEvent.change(input, { target: { value: 'a'.repeat(400) } })
  fireEvent.click(ask)
  await screen.findByText(answer.answer)
  expect(screen.getAllByText(AI_COPY.backtest(0))).toHaveLength(1)
  expect(screen.getAllByText(/absolute error/)).toHaveLength(1)
  fireEvent.click(screen.getByText(REPORTING.pin))
  expect(pin).toHaveBeenCalledWith(answer)
  fireEvent.change(screen.getByLabelText(REPORTING.horizon), { target: { value: '14' } })
  expect(screen.queryByText(answer.answer)).toBeNull()
})
const NativeRequest = globalThis.Request
const send = vi.fn<(request: Request) => Promise<Response>>()
beforeEach(() => {
  // Node's Request needs an absolute URL where browsers resolve relative paths.
  vi.stubGlobal(
    'Request',
    class extends NativeRequest {
      constructor(input: RequestInfo | URL, init?: RequestInit) {
        super(typeof input === 'string' ? new URL(input, window.location.origin) : input, init)
      }
    },
  )
  vi.stubGlobal(
    'fetch',
    send.mockReset().mockImplementation(async () => Response.json([])),
  )
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
  document.documentElement.classList.remove(THEME_CONFIG.darkClass)
})

it.each(actions.map((action) => [action.title, action] as const))(
  'dispatches %s through RTK with the current session',
  async (_, operation) => {
    const store = makeStore()
    store.dispatch(setAccessToken('test-access'))
    const path = operation.path.replace(':id', 'fixture')
    const body = ['GET', 'DELETE'].includes(operation.method) ? undefined : { reference: 'opaque' }
    await store
      .dispatch(inventoryApi.endpoints.execute.initiate({ method: operation.method, path, body }))
      .unwrap()
    const request = send.mock.calls[0][0]
    expect(request.method).toBe(operation.method)
    expect(new URL(request.url).pathname).toBe('/api/v1/' + path)
    expect(request.credentials).toBe('same-origin')
    expect(request.headers.get('authorization')).toBe('Bearer test-access')
    if (body) {
      expect(await request.json()).toEqual(body)
    } else {
      expect(request.body).toBeNull()
    }
    store.dispatch(inventoryApi.util.resetApiState())
  },
)
it('sends an AI question only in the POST body', async () => {
  const store = makeStore()
  await store.dispatch(inventoryApi.endpoints.askAi.initiate({ question: 'stock status' })).unwrap()
  const request = send.mock.calls[0][0]
  expect(new URL(request.url).pathname).toBe('/api/v1/ai/ask')
  expect(await request.json()).toEqual({ question: 'stock status' })
})
it.each([
  [401, COPY.sessionExpired],
  [403, COPY.accessDenied],
  [409, 'Duplicate record'],
] as const)('handles HTTP %s', async (status, expected) => {
  send.mockResolvedValueOnce(Response.json({ title: 'Duplicate record' }, { status }))
  const store = makeStore()
  const result = await store.dispatch(
    authApi.endpoints.login.initiate({ username: 'fixture', password: 'test-only' }),
  )
  expect(extractRtkErrorMessage(result.error)).toBe(expected)
})
it('validates registration before network submission and clears the edited error', async () => {
  send.mockResolvedValueOnce(new Response(null, { status: 401 }))
  const { container } = render(
    <Provider store={makeStore()}>
      <MemoryRouter>
        <Identity />
      </MemoryRouter>
    </Provider>,
  )
  await waitFor(() =>
    expect((screen.getByRole('button', { name: COPY.login }) as HTMLButtonElement).disabled).toBe(
      false,
    ),
  )
  fireEvent.click(screen.getByRole('button', { name: COPY.signUpLink }))
  const form = container.querySelector('form')!
  expect(form.noValidate).toBe(true)
  fireEvent.submit(form)
  const email = form.querySelector('[name=email]')!
  expect(email.getAttribute('aria-invalid')).toBe('true')
  fireEvent.change(email, { target: { value: 'fixture@example.test' } })
  expect(email.getAttribute('aria-invalid')).toBe('false')
  expect(send).toHaveBeenCalledTimes(1)
})
it('applies and restores the shared theme across remounts', () => {
  const first = render(<ThemeSwitch />)
  const initial = document.documentElement.classList.contains(THEME_CONFIG.darkClass)
  fireEvent.click(screen.getByRole('button'))
  first.unmount()
  render(<ThemeSwitch />)
  expect(document.documentElement.classList.contains(THEME_CONFIG.darkClass)).toBe(!initial)
})
