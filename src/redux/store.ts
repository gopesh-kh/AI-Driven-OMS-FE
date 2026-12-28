import { combineSlices, configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { inventoryApi } from '../services/api'
import { authSlice } from './slices/authSlice'

const rootReducer = combineSlices(authSlice, inventoryApi)

export type RootState = ReturnType<typeof rootReducer>

export function makeStore(preloadedState?: Partial<RootState>) {
  const configuredStore = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(inventoryApi.middleware),
    // RTK mutation metadata can contain sign-in form fields. Keep it out of DevTools.
    devTools: false,
  })

  setupListeners(configuredStore.dispatch)
  return configuredStore
}

export const store = makeStore()

export type AppStore = typeof store
export type AppDispatch = AppStore['dispatch']
