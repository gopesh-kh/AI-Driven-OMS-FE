export const ROUTES = {
  home: '/',
  login: '/login',
  signup: '/signup',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  assistant: '/assistant',
  task: '/task/:taskId',
  taskPrefix: '/task/',
  wildcard: '*',
} as const

export const AUTH_ROUTE_PATHS: ReadonlySet<string> = new Set([
  ROUTES.login,
  ROUTES.signup,
  ROUTES.forgotPassword,
  ROUTES.resetPassword,
])

export const buildTaskPath = (slug: string) => `${ROUTES.taskPrefix}${slug}`
