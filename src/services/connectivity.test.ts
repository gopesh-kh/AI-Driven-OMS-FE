import { expect, it } from 'vitest'
import { CONNECTIVITY_COPY } from '../constants/connectivity'
import { getConnectivityErrorMessage } from './connectivity'

it('maps network and gateway errors to human-friendly connectivity messages', () => {
  expect(getConnectivityErrorMessage({ status: 'FETCH_ERROR', error: 'TypeError' })).toBe(
    CONNECTIVITY_COPY.backendUnreachable,
  )
  expect(getConnectivityErrorMessage({ status: 'TIMEOUT_ERROR', error: 'Timeout' })).toBe(
    CONNECTIVITY_COPY.requestTimeout,
  )
  expect(getConnectivityErrorMessage({ status: 502, data: null })).toBe(
    CONNECTIVITY_COPY.backendUnreachable,
  )
  expect(getConnectivityErrorMessage({ status: 503, data: null })).toBe(
    CONNECTIVITY_COPY.serviceUnavailable,
  )
  expect(getConnectivityErrorMessage({ status: 504, data: null })).toBe(
    CONNECTIVITY_COPY.serviceUnavailable,
  )
})

it('returns null for normal HTTP application responses', () => {
  expect(getConnectivityErrorMessage({ status: 400, data: null })).toBeNull()
  expect(getConnectivityErrorMessage({ status: 401, data: null })).toBeNull()
  expect(getConnectivityErrorMessage({ status: 404, data: null })).toBeNull()
  expect(getConnectivityErrorMessage(null)).toBeNull()
})
