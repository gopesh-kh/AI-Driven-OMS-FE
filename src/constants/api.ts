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

export const API_VERSION = 'v1'
export const API_BASE = `/api/${API_VERSION}/`

export const API_PATHS = {
  base: API_BASE,
  health: `${API_BASE}health`,
  authRoot: `${API_BASE}auth/`,
  adminReset: 'auth/admin-reset',
  exportValuation: 'reports/valuation/export',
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
  rules: 'rules',
  rulesEvaluate: 'rules/evaluate',
  rulesApprovals: 'rules/approvals',
  rulesDecide: 'rules/approvals/:id/decide',
  suppliers: 'suppliers',
  supplierById: 'suppliers/:id',
  supplierPrices: 'suppliers/:id/prices',
  purchaseOrders: 'purchase-orders',
  purchaseOrderSubmit: 'purchase-orders/:id/submit',
  purchaseOrderApprove: 'purchase-orders/:id/approve',
  purchaseOrderSend: 'purchase-orders/:id/send',
  purchaseOrderReceive: 'purchase-orders/:id/receive',
  purchaseOrderReturn: 'purchase-orders/:id/return',
  transfers: 'transfers',
  customers: 'customers',
  approveTransfer: 'transfers/:id/approve',
  cancelTransfer: 'transfers/:id/cancel',
  dispatchTransfer: 'transfers/:id/dispatch',
  receiveTransfer: 'transfers/:id/receive',
  allocateOrder: 'orders/:id/allocate',
  cancelOrder: 'orders/:id/cancel',
  dispatchOrder: 'orders/:id/dispatch',
  returnOrder: 'orders/:id/return',
  editCustomer: 'customers/:id',
  pickOrder: 'orders/:id/pick',
  packOrder: 'orders/:id/pack',
  writeOff: 'orders/:id/writeoff',
  adjustment: 'adjustments',
  shipOrder: 'orders/:id/ship',
  approveCount: 'counts/:id/approve',
  orders: 'orders',
  counts: 'counts',
  dashboard: 'dashboard',
  audit: 'audit',
  activityReport: 'reports/activity',
  supplierReport: 'reports/suppliers',
  reportsValuation: 'reports/valuation',
  aiAsk: 'ai/ask',
} as const

export const API_TAGS = {
  sites: 'Sites',
  users: 'Users',
  catalog: 'Catalog',
  balances: 'Balances',
  suppliers: 'Suppliers',
  purchaseOrders: 'PurchaseOrders',
  orders: 'Orders',
  customers: 'Customers',
  transfers: 'Transfers',
  counts: 'Counts',
  approvals: 'Approvals',
} as const

export const ALL_API_TAGS = [
  API_TAGS.sites,
  API_TAGS.users,
  API_TAGS.catalog,
  API_TAGS.balances,
  API_TAGS.suppliers,
  API_TAGS.purchaseOrders,
  API_TAGS.orders,
  API_TAGS.customers,
  API_TAGS.transfers,
  API_TAGS.counts,
  API_TAGS.approvals,
] as const

export const PAGINATION_HEADERS = {
  totalCount: 'x-total-count',
  page: 'x-page',
  pageSize: 'x-page-size',
  totalPages: 'x-total-pages',
} as const

export const PAGINATION_DEFAULTS = {
  page: 1,
  pageSize: 200,
} as const

export type HttpMethod = (typeof HTTP_METHODS)[keyof typeof HTTP_METHODS]
