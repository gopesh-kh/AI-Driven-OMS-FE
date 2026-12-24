import { configureStore } from '@reduxjs/toolkit'
import { inventoryApi } from '../services/api'

export const store = configureStore({
  reducer: { [inventoryApi.reducerPath]: inventoryApi.reducer },
  middleware: (defaults) => defaults().concat(inventoryApi.middleware),
  devTools: false,
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
