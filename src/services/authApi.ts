import { API_PATHS, HTTP_METHODS, HTTP_STATUS } from '../constants/api'
import { COPY } from '../constants/copy'
import { inventoryApi } from './api'
import { extractProblemMessage, type ForgotPasswordResult, type Session } from './session'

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

interface ProblemLike {
  title?: string
  errors?: Record<string, string[]>
}

export function extractRtkErrorMessage(
  error: unknown,
  fallback: string = COPY.requestFailed,
): string {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status: unknown }).status
    if (status === HTTP_STATUS.unauthorized) {
      return COPY.sessionExpired
    }
    if (status === HTTP_STATUS.forbidden) {
      return COPY.accessDenied
    }
    const data = 'data' in error ? (error as { data: unknown }).data : null
    if (typeof data === 'object' && data !== null) {
      return extractProblemMessage(data as ProblemLike, fallback)
    }
  }

  return error instanceof Error && error.message ? error.message : fallback
}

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
