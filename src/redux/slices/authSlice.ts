import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { type Session } from '../../services/session'

export interface AuthState {
  accessToken: string
  role: string
  warehouseId: string | null
}

const initialState: AuthState = {
  accessToken: '',
  role: '',
  warehouseId: null,
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload
    },
    setSession(state, action: PayloadAction<Session>) {
      state.accessToken = action.payload.accessToken
      state.role = action.payload.role
      state.warehouseId = action.payload.warehouseId
    },
    clearAuth(state) {
      state.accessToken = ''
      state.role = ''
      state.warehouseId = null
    },
  },
  selectors: {
    selectAccessToken: (state) => state.accessToken,
    selectIsAuthenticated: (state) => state.accessToken.length > 0,
    selectSession: (state): Session | null =>
      state.accessToken
        ? {
            accessToken: state.accessToken,
            role: state.role,
            warehouseId: state.warehouseId,
          }
        : null,
  },
})

export const { setAccessToken, setSession, clearAuth } = authSlice.actions
export const { selectAccessToken, selectIsAuthenticated, selectSession } = authSlice.selectors
