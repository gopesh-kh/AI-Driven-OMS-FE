import { API_PATHS, HTTP_METHODS, type HttpMethod } from '../constants/api'
import { FIELD_NAMES, FIELD_TYPES, OPERATION_TITLES } from '../constants/copy'
import { ALL_STANDARD_ROLES, ROLE_OPTIONS, ROLES, type AccessRole } from '../constants/roles'

export interface Operation {
  title: string
  method: HttpMethod
  path: string
  fields: Record<string, string>
  roles: readonly AccessRole[]
}

const INVENTORY_WRITE_ROLES: readonly AccessRole[] = [ROLES.warehouseManager]
const RULE_KIND_OPTIONS = [
  'StockThreshold',
  'CreditLimit',
  'BackOrderPolicy',
  'PoDuplicationWindowHours',
  'PoApprovalAmount',
  'ReceiptTolerancePercent',
  'TransferSlaHours',
  'CountVariancePercent',
].join('|')

export const actions: Operation[] = [
  {
    title: OPERATION_TITLES.warehouseDirectory,
    method: HTTP_METHODS.get,
    path: API_PATHS.administrationSites,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.createSite,
    method: HTTP_METHODS.post,
    path: API_PATHS.administrationSites,
    fields: {
      [FIELD_NAMES.name]: FIELD_TYPES.text,
      [FIELD_NAMES.parentId]: FIELD_TYPES.site,
    },
    roles: [],
  },
  {
    title: OPERATION_TITLES.archiveSite,
    method: HTTP_METHODS.delete,
    path: API_PATHS.administrationSiteById,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.site,
    },
    roles: [],
  },
  {
    title: OPERATION_TITLES.userDirectory,
    method: HTTP_METHODS.get,
    path: API_PATHS.administrationUsers,
    fields: {},
    roles: [],
  },
  {
    title: OPERATION_TITLES.changeAccess,
    method: HTTP_METHODS.put,
    path: API_PATHS.administrationUserById,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.text,
      [FIELD_NAMES.role]: ROLE_OPTIONS,
      [FIELD_NAMES.warehouseId]: FIELD_TYPES.site,
      [FIELD_NAMES.disabled]: FIELD_TYPES.boolean,
    },
    roles: [],
  },
  {
    title: OPERATION_TITLES.catalog,
    method: HTTP_METHODS.get,
    path: API_PATHS.catalog,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.newProduct,
    method: HTTP_METHODS.post,
    path: API_PATHS.catalog,
    fields: {
      [FIELD_NAMES.sku]: FIELD_TYPES.text,
      [FIELD_NAMES.name]: FIELD_TYPES.text,
      [FIELD_NAMES.category]: FIELD_TYPES.text,
      [FIELD_NAMES.unit]: FIELD_TYPES.text,
      [FIELD_NAMES.price]: FIELD_TYPES.number,
    },
    roles: [],
  },
  {
    title: OPERATION_TITLES.editProduct,
    method: HTTP_METHODS.put,
    path: API_PATHS.catalogById,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.text,
      [FIELD_NAMES.sku]: FIELD_TYPES.text,
      [FIELD_NAMES.name]: FIELD_TYPES.text,
      [FIELD_NAMES.category]: FIELD_TYPES.text,
      [FIELD_NAMES.unit]: FIELD_TYPES.text,
      [FIELD_NAMES.price]: FIELD_TYPES.number,
    },
    roles: [],
  },
  {
    title: OPERATION_TITLES.stockLimits,
    method: HTTP_METHODS.put,
    path: API_PATHS.catalogLimits,
    fields: {
      [FIELD_NAMES.productId]: FIELD_TYPES.text,
      [FIELD_NAMES.warehouseId]: FIELD_TYPES.site,
      [FIELD_NAMES.safety]: FIELD_TYPES.number,
      [FIELD_NAMES.reorder]: FIELD_TYPES.number,
      [FIELD_NAMES.maximum]: FIELD_TYPES.number,
    },
    roles: [],
  },
  {
    title: OPERATION_TITLES.stockBalances,
    method: HTTP_METHODS.get,
    path: API_PATHS.inventory,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.stockLedger,
    method: HTTP_METHODS.get,
    path: API_PATHS.inventoryLedger,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.openingStock,
    method: HTTP_METHODS.post,
    path: API_PATHS.inventoryOpening,
    fields: {
      [FIELD_NAMES.productId]: FIELD_TYPES.text,
      [FIELD_NAMES.siteId]: FIELD_TYPES.site,
      [FIELD_NAMES.quantity]: FIELD_TYPES.number,
      [FIELD_NAMES.reference]: FIELD_TYPES.text,
    },
    roles: INVENTORY_WRITE_ROLES,
  },
  {
    title: OPERATION_TITLES.reserveStock,
    method: HTTP_METHODS.post,
    path: API_PATHS.inventoryReserve,
    fields: {
      [FIELD_NAMES.productId]: FIELD_TYPES.text,
      [FIELD_NAMES.siteId]: FIELD_TYPES.site,
      [FIELD_NAMES.quantity]: FIELD_TYPES.number,
      [FIELD_NAMES.reference]: FIELD_TYPES.text,
    },
    roles: INVENTORY_WRITE_ROLES,
  },
  {
    title: OPERATION_TITLES.releaseStock,
    method: HTTP_METHODS.post,
    path: API_PATHS.inventoryRelease,
    fields: {
      [FIELD_NAMES.productId]: FIELD_TYPES.text,
      [FIELD_NAMES.siteId]: FIELD_TYPES.site,
      [FIELD_NAMES.quantity]: FIELD_TYPES.number,
      [FIELD_NAMES.reference]: FIELD_TYPES.text,
    },
    roles: INVENTORY_WRITE_ROLES,
  },
  {
    title: OPERATION_TITLES.rulesDirectory,
    method: HTTP_METHODS.get,
    path: API_PATHS.rules,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.publishRule,
    method: HTTP_METHODS.post,
    path: API_PATHS.rules,
    fields: {
      [FIELD_NAMES.kind]: RULE_KIND_OPTIONS,
      [FIELD_NAMES.threshold]: FIELD_TYPES.number,
      [FIELD_NAMES.unit]: FIELD_TYPES.text,
      [FIELD_NAMES.description]: FIELD_TYPES.text,
    },
    roles: [],
  },
  {
    title: OPERATION_TITLES.evaluateRule,
    method: HTTP_METHODS.post,
    path: API_PATHS.rulesEvaluate,
    fields: {
      [FIELD_NAMES.kind]: RULE_KIND_OPTIONS,
      [FIELD_NAMES.value]: FIELD_TYPES.number,
      [FIELD_NAMES.referenceId]: FIELD_TYPES.text,
      [FIELD_NAMES.warehouseId]: FIELD_TYPES.site,
    },
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.approvalQueue,
    method: HTTP_METHODS.get,
    path: API_PATHS.rulesApprovals,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.decideApproval,
    method: HTTP_METHODS.post,
    path: API_PATHS.rulesDecide,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.text,
      [FIELD_NAMES.approve]: FIELD_TYPES.boolean,
      [FIELD_NAMES.reason]: FIELD_TYPES.text,
      [FIELD_NAMES.expectedRuleVersion]: FIELD_TYPES.number,
    },
    roles: [],
  },
  {
    title: OPERATION_TITLES.supplierDirectory,
    method: HTTP_METHODS.get,
    path: API_PATHS.suppliers,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.newSupplier,
    method: HTTP_METHODS.post,
    path: API_PATHS.suppliers,
    fields: {
      [FIELD_NAMES.name]: FIELD_TYPES.text,
      [FIELD_NAMES.contactName]: FIELD_TYPES.text,
      [FIELD_NAMES.contactEmail]: FIELD_TYPES.text,
      [FIELD_NAMES.leadTimeDays]: FIELD_TYPES.number,
    },
    roles: [ROLES.procurementOfficer],
  },
  {
    title: OPERATION_TITLES.editSupplier,
    method: HTTP_METHODS.put,
    path: API_PATHS.supplierById,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.text,
      [FIELD_NAMES.name]: FIELD_TYPES.text,
      [FIELD_NAMES.contactName]: FIELD_TYPES.text,
      [FIELD_NAMES.contactEmail]: FIELD_TYPES.text,
      [FIELD_NAMES.leadTimeDays]: FIELD_TYPES.number,
    },
    roles: [ROLES.procurementOfficer],
  },
  {
    title: OPERATION_TITLES.addSupplierPrice,
    method: HTTP_METHODS.post,
    path: API_PATHS.supplierPrices,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.text,
      [FIELD_NAMES.productId]: FIELD_TYPES.text,
      [FIELD_NAMES.unitPrice]: FIELD_TYPES.number,
      [FIELD_NAMES.effectiveFrom]: FIELD_TYPES.text,
      [FIELD_NAMES.effectiveTo]: FIELD_TYPES.text,
    },
    roles: [ROLES.procurementOfficer],
  },
  {
    title: OPERATION_TITLES.purchaseOrders,
    method: HTTP_METHODS.get,
    path: API_PATHS.purchaseOrders,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.newPurchaseOrder,
    method: HTTP_METHODS.post,
    path: API_PATHS.purchaseOrders,
    fields: {
      [FIELD_NAMES.supplierId]: FIELD_TYPES.text,
      [FIELD_NAMES.siteId]: FIELD_TYPES.site,
      [FIELD_NAMES.productId]: FIELD_TYPES.text,
      [FIELD_NAMES.quantity]: FIELD_TYPES.number,
      [FIELD_NAMES.unitPrice]: FIELD_TYPES.number,
      [FIELD_NAMES.reference]: FIELD_TYPES.text,
    },
    roles: [ROLES.procurementOfficer],
  },
  {
    title: OPERATION_TITLES.submitPurchaseOrder,
    method: HTTP_METHODS.post,
    path: API_PATHS.purchaseOrderSubmit,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.text,
    },
    roles: [ROLES.procurementOfficer],
  },
  {
    title: OPERATION_TITLES.approvePurchaseOrder,
    method: HTTP_METHODS.post,
    path: API_PATHS.purchaseOrderApprove,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.text,
    },
    roles: [],
  },
  {
    title: OPERATION_TITLES.sendPurchaseOrder,
    method: HTTP_METHODS.post,
    path: API_PATHS.purchaseOrderSend,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.text,
    },
    roles: [ROLES.procurementOfficer],
  },
  {
    title: OPERATION_TITLES.receivePurchaseOrder,
    method: HTTP_METHODS.post,
    path: API_PATHS.purchaseOrderReceive,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.text,
      [FIELD_NAMES.quantity]: FIELD_TYPES.number,
      [FIELD_NAMES.reference]: FIELD_TYPES.text,
    },
    roles: [ROLES.warehouseManager],
  },
  {
    title: OPERATION_TITLES.returnPurchaseOrder,
    method: HTTP_METHODS.post,
    path: API_PATHS.purchaseOrderReturn,
    fields: {
      [FIELD_NAMES.id]: FIELD_TYPES.text,
      [FIELD_NAMES.quantity]: FIELD_TYPES.number,
      [FIELD_NAMES.reference]: FIELD_TYPES.text,
    },
    roles: [ROLES.warehouseManager, ROLES.procurementOfficer],
  },
  {
    title: OPERATION_TITLES.transfers,
    method: HTTP_METHODS.get,
    path: API_PATHS.transfers,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.newTransfer,
    method: HTTP_METHODS.post,
    path: API_PATHS.transfers,
    fields: {
      [FIELD_NAMES.productId]: FIELD_TYPES.text,
      [FIELD_NAMES.sourceSiteId]: FIELD_TYPES.site,
      [FIELD_NAMES.destinationSiteId]: FIELD_TYPES.site,
      [FIELD_NAMES.quantity]: FIELD_TYPES.number,
      [FIELD_NAMES.reference]: FIELD_TYPES.text,
    },
    roles: [ROLES.warehouseManager],
  },
  {
    title: OPERATION_TITLES.customers,
    method: HTTP_METHODS.get,
    path: API_PATHS.customers,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.newCustomer,
    method: HTTP_METHODS.post,
    path: API_PATHS.customers,
    fields: {
      [FIELD_NAMES.name]: FIELD_TYPES.text,
      [FIELD_NAMES.email]: FIELD_TYPES.text,
      [FIELD_NAMES.creditLimit]: FIELD_TYPES.number,
    },
    roles: [ROLES.salesExecutive],
  },
  {
    title: OPERATION_TITLES.salesOrders,
    method: HTTP_METHODS.get,
    path: API_PATHS.orders,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.cycleCounts,
    method: HTTP_METHODS.get,
    path: API_PATHS.counts,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
  {
    title: OPERATION_TITLES.auditHistory,
    method: HTTP_METHODS.get,
    path: API_PATHS.audit,
    fields: {},
    roles: [ROLES.auditor],
  },
  {
    title: OPERATION_TITLES.valuationReport,
    method: HTTP_METHODS.get,
    path: API_PATHS.reportsValuation,
    fields: {},
    roles: ALL_STANDARD_ROLES,
  },
]
