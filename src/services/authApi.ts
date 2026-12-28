import { API_PATHS, HTTP_METHODS } from '../constants/api'
import { inventoryApi } from './api'
import { type ForgotPasswordResult, type Session } from './session'

interface LoginRequest {
  username: string
  password: string
}

interface RegisterRequest {
  username: string
  email: string
  password: string
}

interface ForgotPasswordRequest {
  email: string
}

interface ResetPasswordRequest {
  email: string
  token: string
  newPassword: string
}

export { extractRtkErrorMessage } from './apiError'

const authPath = (segment: string) => `auth/${segment}`

export const authApi = inventoryApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<Session, LoginRequest>({
      query: (body) => ({
        url: authPath(API_PATHS.authLogin),
        method: HTTP_METHODS.post,
        body,
      }),
    }),
    register: build.mutation<void, RegisterRequest>({
      query: (body) => ({
        url: authPath(API_PATHS.authRegister),
        method: HTTP_METHODS.post,
        body,
      }),
    }),
    forgotPassword: build.mutation<ForgotPasswordResult, ForgotPasswordRequest>({
      query: (body) => ({
        url: authPath(API_PATHS.authForgotPassword),
        method: HTTP_METHODS.post,
        body,
      }),
    }),
    resetPassword: build.mutation<void, ResetPasswordRequest>({
      query: (body) => ({
        url: authPath(API_PATHS.authResetPassword),
        method: HTTP_METHODS.post,
        body,
      }),
    }),
    refresh: build.mutation<Session, void>({
      query: () => ({
        url: authPath(API_PATHS.authRefresh),
        method: HTTP_METHODS.post,
      }),
    }),
    logout: build.mutation<void, void>({
      query: () => ({
        url: authPath(API_PATHS.authLogout),
        method: HTTP_METHODS.post,
      }),
    }),
  }),
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useRefreshMutation,
  useLogoutMutation,
} = authApi
