import { COPY, FIELD_NAMES, FIELD_TYPES, formatLabel, OPERATION_TITLES } from '../constants/copy'
import {
  FRIENDLY_FIELD_LABELS,
  HIDDEN_AUDIT_COLUMNS,
  HIDDEN_AUDIT_HISTORY_COLUMNS,
} from '../constants/workspace'

export const PURCHASE_ORDER_ACTIONS: ReadonlySet<string> = new Set([
  OPERATION_TITLES.submitPurchaseOrder,
  OPERATION_TITLES.approvePurchaseOrder,
  OPERATION_TITLES.sendPurchaseOrder,
  OPERATION_TITLES.receivePurchaseOrder,
  OPERATION_TITLES.returnPurchaseOrder,
])

export const SALES_ORDER_ACTIONS: ReadonlySet<string> = new Set([
  OPERATION_TITLES.allocateOrder,
  OPERATION_TITLES.cancelOrder,
  OPERATION_TITLES.dispatchOrder,
  OPERATION_TITLES.returnOrder,
  OPERATION_TITLES.pickOrder,
  OPERATION_TITLES.packOrder,
  OPERATION_TITLES.writeOff,
  OPERATION_TITLES.shipOrder,
])

export const TRANSFER_ACTIONS: ReadonlySet<string> = new Set([
  OPERATION_TITLES.approveTransfer,
  OPERATION_TITLES.cancelTransfer,
  OPERATION_TITLES.dispatchTransfer,
  OPERATION_TITLES.receiveTransfer,
])

export const COUNT_ACTIONS: ReadonlySet<string> = new Set([OPERATION_TITLES.approveCount])

export function parseFieldValue(rawValue: FormDataEntryValue | null, type: string) {
  if (!rawValue) {
    return null
  }

  if (type === FIELD_TYPES.number) {
    return Number(rawValue)
  }

  if (type === FIELD_TYPES.boolean) {
    return rawValue === COPY.booleanTrue
  }

  return typeof rawValue === 'string' ? rawValue.trim() : rawValue
}

export const isVisibleColumn = (column: string, operationTitle?: string) => {
  if (HIDDEN_AUDIT_COLUMNS.has(column)) {
    return false
  }
  if (
    operationTitle === OPERATION_TITLES.auditHistory &&
    HIDDEN_AUDIT_HISTORY_COLUMNS.has(column)
  ) {
    return false
  }
  return true
}

export function getFriendlyFieldLabel(operationTitle: string, key: string): string {
  if (key === FIELD_NAMES.parentId) {
    return FRIENDLY_FIELD_LABELS.parentId
  }
  if (key === FIELD_NAMES.productId) {
    return FRIENDLY_FIELD_LABELS.productId
  }
  if (key === FIELD_NAMES.supplierId) {
    return FRIENDLY_FIELD_LABELS.supplierId
  }
  if (key === FIELD_NAMES.customerId) {
    return FRIENDLY_FIELD_LABELS.customerId
  }
  if (key === FIELD_NAMES.siteId) {
    return FRIENDLY_FIELD_LABELS.siteId
  }
  if (key === FIELD_NAMES.warehouseId) {
    return FRIENDLY_FIELD_LABELS.warehouseId
  }
  if (key === FIELD_NAMES.sourceSiteId) {
    return FRIENDLY_FIELD_LABELS.sourceSiteId
  }
  if (key === FIELD_NAMES.destinationSiteId) {
    return FRIENDLY_FIELD_LABELS.destinationSiteId
  }
  if (key === FIELD_NAMES.reference || key === FIELD_NAMES.referenceId) {
    return FRIENDLY_FIELD_LABELS.reference
  }
  if (key === FIELD_NAMES.id) {
    if (operationTitle === OPERATION_TITLES.archiveSite) {
      return FRIENDLY_FIELD_LABELS.archiveSiteId
    }
    if (operationTitle === OPERATION_TITLES.changeAccess) {
      return FRIENDLY_FIELD_LABELS.changeAccessId
    }
    if (operationTitle === OPERATION_TITLES.editProduct) {
      return FRIENDLY_FIELD_LABELS.editProductId
    }
    if (
      operationTitle === OPERATION_TITLES.editSupplier ||
      operationTitle === OPERATION_TITLES.addSupplierPrice
    ) {
      return FRIENDLY_FIELD_LABELS.supplierTargetId
    }
    if (operationTitle === OPERATION_TITLES.decideApproval) {
      return FRIENDLY_FIELD_LABELS.decideApprovalId
    }
    if (PURCHASE_ORDER_ACTIONS.has(operationTitle)) {
      return FRIENDLY_FIELD_LABELS.purchaseOrderId
    }
    if (SALES_ORDER_ACTIONS.has(operationTitle)) {
      return FRIENDLY_FIELD_LABELS.salesOrderId
    }
    if (operationTitle === OPERATION_TITLES.editCustomer) {
      return FRIENDLY_FIELD_LABELS.customerId
    }
    if (TRANSFER_ACTIONS.has(operationTitle)) {
      return FRIENDLY_FIELD_LABELS.transferId
    }
    if (COUNT_ACTIONS.has(operationTitle)) {
      return FRIENDLY_FIELD_LABELS.cycleCountId
    }
  }
  return formatLabel(key)
}
