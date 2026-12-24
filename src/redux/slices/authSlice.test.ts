import { expect, it } from 'vitest'
import { makeStore } from '../store'
import {
  clearAuth,
  selectAccessToken,
  selectIsAuthenticated,
  selectSession,
  setAccessToken,
  setSession,
} from './authSlice'

it('stores and clears access token and session via typed RTK 2.x slice selectors', () => {
  const testStore = makeStore()
  expect(selectAccessToken(testStore.getState())).toBe('')
  expect(selectIsAuthenticated(testStore.getState())).toBe(false)
  expect(selectSession(testStore.getState())).toBeNull()

  testStore.dispatch(setAccessToken('jwt-token-123'))
  expect(selectAccessToken(testStore.getState())).toBe('jwt-token-123')
  expect(selectIsAuthenticated(testStore.getState())).toBe(true)

  testStore.dispatch(
    setSession({
      accessToken: 'jwt-full-456',
      role: 'Administrator',
      warehouseId: 'wh-1',
    }),
  )
  expect(selectSession(testStore.getState())).toEqual({
    accessToken: 'jwt-full-456',
    role: 'Administrator',
    warehouseId: 'wh-1',
  })

  testStore.dispatch(clearAuth())
  expect(selectAccessToken(testStore.getState())).toBe('')
  expect(selectIsAuthenticated(testStore.getState())).toBe(false)
  expect(selectSession(testStore.getState())).toBeNull()
})
