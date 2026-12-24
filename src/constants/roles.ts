export const ROLES = {
  administrator: 'Administrator',
  warehouseManager: 'WarehouseManager',
  procurementOfficer: 'ProcurementOfficer',
  salesExecutive: 'SalesExecutive',
  auditor: 'Auditor',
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
