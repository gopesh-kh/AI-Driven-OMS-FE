export const HTTP_METHODS = {
  get: 'GET',
  post: 'POST',
  put: 'PUT',
  delete: 'DELETE',
} as const

export const HTTP_STATUS = {
  noContent: 204,
  unauthorized: 401,
  forbidden: 403,
} as const

export const API_HEADERS = {
  authorization: 'authorization',
  authorizationTitle: 'Authorization',
  contentType: 'Content-Type',
  json: 'application/json',
  bearerPrefix: 'Bearer ',
} as const

export const API_PATHS = {
  base: '/api/v1/',
  health: '/api/v1/health',
  authRoot: '/api/v1/auth/',
  authLogin: 'login',
  authRegister: 'register',
  authForgotPassword: 'forgot-password',
  authResetPassword: 'reset-password',
  authRefresh: 'refresh',
  authLogout: 'logout',
  administrationSites: 'administration/sites',
  administrationUsers: 'administration/users',
  administrationUserById: 'administration/users/:id',
  administrationSiteById: 'administration/sites/:id',
  catalog: 'catalog',
  catalogById: 'catalog/:id',
  catalogLimits: 'catalog/limits',
  inventory: 'inventory',
  inventoryLedger: 'inventory/ledger',
  inventoryOpening: 'inventory/opening',
  inventoryReserve: 'inventory/reserve',
  inventoryRelease: 'inventory/release',
} as const

export const API_TAGS = {
  sites: 'Sites',
  users: 'Users',
} as const

export type HttpMethod = (typeof HTTP_METHODS)[keyof typeof HTTP_METHODS]
