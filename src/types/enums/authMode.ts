export const AUTH_MODES = {
  login: 'login',
  signup: 'signup',
  forgot: 'forgot',
  reset: 'reset',
} as const

export type AuthMode = (typeof AUTH_MODES)[keyof typeof AUTH_MODES]
