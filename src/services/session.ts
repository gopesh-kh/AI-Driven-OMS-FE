import { API_HEADERS, API_PATHS, HTTP_METHODS, HTTP_STATUS } from '../constants/api'
import { COPY } from '../constants/copy'

export interface Session {
  accessToken: string
  role: string
  warehouseId: string | null
}

export interface ForgotPasswordResult {
  message: string
  resetToken?: string | null
}

interface ProblemResponse {
  title?: string
  errors?: Record<string, string[]>
}

export function extractProblemMessage(problem: ProblemResponse | null, fallback: string) {
  if (problem?.errors) {
    const fieldMessages = Object.values(problem.errors).flat().filter(Boolean)
    if (fieldMessages.length > 0) {
      return fieldMessages.join(' ')
    }
  }

  return problem?.title || fallback
}

export async function request<T>(
  path: string,
  body?: unknown,
  token?: string,
  method = HTTP_METHODS.post,
): Promise<T> {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: {
      [API_HEADERS.contentType]: API_HEADERS.json,
      ...(token ? { [API_HEADERS.authorizationTitle]: `${API_HEADERS.bearerPrefix}${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!response.ok) {
    const problem = (await response.json().catch(() => null)) as ProblemResponse | null
    const message =
      response.status === HTTP_STATUS.unauthorized
        ? COPY.sessionExpired
        : response.status === HTTP_STATUS.forbidden
          ? COPY.accessDenied
          : extractProblemMessage(problem, COPY.requestFailed)
    throw new Error(message)
  }

  return response.status === HTTP_STATUS.noContent ? (undefined as T) : response.json()
}

export const auth = {
  login: (username: string, password: string) =>
    request<Session>(`${API_PATHS.authRoot}${API_PATHS.authLogin}`, { username, password }),
  register: (username: string, email: string, password: string) =>
    request<void>(`${API_PATHS.authRoot}${API_PATHS.authRegister}`, {
      username,
      email,
      password,
    }),
  forgotPassword: (email: string) =>
    request<ForgotPasswordResult>(`${API_PATHS.authRoot}${API_PATHS.authForgotPassword}`, {
      email,
    }),
  resetPassword: (email: string, token: string, newPassword: string) =>
    request<void>(`${API_PATHS.authRoot}${API_PATHS.authResetPassword}`, {
      email,
      token,
      newPassword,
    }),
  refresh: () => request<Session>(`${API_PATHS.authRoot}${API_PATHS.authRefresh}`),
  logout: () => request<void>(`${API_PATHS.authRoot}${API_PATHS.authLogout}`),
}
