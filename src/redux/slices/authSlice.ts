import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface AuthState {
  accessToken: string
}

const initialState: AuthState = {
  accessToken: '',
}

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAccessToken(state, action: PayloadAction<string>) {
      state.accessToken = action.payload
    },
    clearAuth(state) {
      state.accessToken = ''
    },
  },
  selectors: {
    selectAccessToken: (state) => state.accessToken,
    selectIsAuthenticated: (state) => state.accessToken.length > 0,
  },
})

export const { setAccessToken, clearAuth } = authSlice.actions
export const { selectAccessToken, selectIsAuthenticated } = authSlice.selectors
