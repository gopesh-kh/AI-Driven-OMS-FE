export const ROLES = {
  administrator: 'Admin',
  warehouseManager: 'WarehouseAdmin',
  procurementOfficer: 'Buyer',
  salesExecutive: 'Seller',
  auditor: 'User',
} as const

export type AccessRole = (typeof ROLES)[keyof typeof ROLES]

export const ALL_STANDARD_ROLES: readonly AccessRole[] = [
  ROLES.warehouseManager,
  ROLES.procurementOfficer,
  ROLES.salesExecutive,
  ROLES.auditor,
]

export const ALL_ROLES: readonly AccessRole[] = [ROLES.administrator, ...ALL_STANDARD_ROLES]

export const ROLE_OPTIONS = ALL_ROLES.join('|')
