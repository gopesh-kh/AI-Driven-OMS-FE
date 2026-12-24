import { expect, it } from 'vitest'
import { makeStore } from '../store'
import { clearAuth, selectAccessToken, selectIsAuthenticated, setAccessToken } from './authSlice'

it('stores and clears access token via typed RTK 2.x slice selectors', () => {
  const testStore = makeStore()
  expect(selectAccessToken(testStore.getState())).toBe('')
  expect(selectIsAuthenticated(testStore.getState())).toBe(false)

  testStore.dispatch(setAccessToken('jwt-token-123'))
  expect(selectAccessToken(testStore.getState())).toBe('jwt-token-123')
  expect(selectIsAuthenticated(testStore.getState())).toBe(true)

  testStore.dispatch(clearAuth())
  expect(selectAccessToken(testStore.getState())).toBe('')
  expect(selectIsAuthenticated(testStore.getState())).toBe(false)
})
