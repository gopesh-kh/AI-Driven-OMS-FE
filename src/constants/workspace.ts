export const NAV_GROUP_LABELS = {
  reports: 'Reports',
  fulfillment: 'Orders & Transfers',
  inventory: 'Stock & Products',
  catalog: 'Products',
  warehouses: 'Warehouses',
  suppliers: 'Suppliers',
  purchasing: 'Purchasing',
  governance: 'Approvals',
  administration: 'Team & Setup',
} as const

export const WORKSPACE_COPY = {
  download: 'Download CSV',
  filename: 'valuation.csv',
  mime: 'text/csv;charset=utf-8',
  approveAction: 'Approve',
  rejectAction: 'Reject',
  submitAction: 'Submit',
  sendAction: 'Send',
  approvedFromQueueReason: 'Approved from queue',
  rejectedFromQueueReason: 'Rejected from queue',
  requestApprovedToast: 'Request approved',
  requestRejectedToast: 'Request rejected',
  orderSubmittedToast: 'Order submitted for approval',
  orderApprovedToast: 'Order approved',
  orderSentToast: 'Order marked as sent',
  searchPurchaseOrders: 'Search purchase orders…',
  colOrder: 'Order',
  colSupplier: 'Supplier',
  colProduct: 'Product',
  colLocation: 'Location',
  colQtyRatio: 'Qty (Rcvd / Ord)',
  colOrdered: 'Ordered',
  colReceived: 'Received',
  colTotal: 'Total',
  colStatus: 'Status',
  colActions: 'Actions',
} as const

export const FRIENDLY_FIELD_LABELS = {
  parentId: 'Parent warehouse or zone (optional)',
  productId: 'Product',
  supplierId: 'Supplier',
  siteId: 'Location / Bin',
  warehouseId: 'Warehouse',
  sourceSiteId: 'From location',
  destinationSiteId: 'To location',
  reference: 'Reference',
  archiveSiteId: 'Location to archive',
  changeAccessId: 'User account',
  editProductId: 'Product to edit',
  supplierTargetId: 'Supplier',
  decideApprovalId: 'Pending approval request',
  purchaseOrderId: 'Purchase order',
  salesOrderId: 'Sales order',
  customerId: 'Customer',
  transferId: 'Transfer',
  cycleCountId: 'Stock count',
} as const

export const HIDDEN_AUDIT_COLUMNS = new Set([
  'id',
  'requestReference',
  'reference',
  'referenceId',
  'createdAt',
  'createdBy',
  'updatedAt',
  'updatedBy',
  'modifiedAt',
  'modifiedBy',
  'deletedAt',
  'deletedBy',
  'isDeleted',
  'version',
])

export const CURRENCY_COLUMNS = new Set(['price', 'unitPrice', 'totalAmount'])

export const SITE_LOOKUP_COLUMNS = new Set([
  'siteId',
  'warehouseId',
  'parentId',
  'sourceSiteId',
  'destinationSiteId',
])

export const HIDDEN_AUDIT_HISTORY_COLUMNS = new Set(['id', 'entityId'])

export const COLUMN_LABELS: Record<string, string> = {
  id: 'ID',
  warehouseId: 'Warehouse',
  siteId: 'Location',
  parentId: 'Parent Location',
  sourceSiteId: 'From Location',
  destinationSiteId: 'To Location',
  productId: 'Product',
  supplierId: 'Supplier',
  customerId: 'Customer',
  purchaseOrderId: 'Purchase Order',
  salesOrderId: 'Sales Order',
  transferOrderId: 'Transfer',
  userId: 'User',
  ruleId: 'Rule',
  ruleVersion: 'Version',
  orderId: 'Order',
  referenceId: 'Reference',
  entityId: 'Record',
  sku: 'SKU',
  onHand: 'On Hand',
  reserved: 'Reserved',
  available: 'Available',
  orderedQuantity: 'Ordered Qty',
  receivedQuantity: 'Received Qty',
  unitPrice: 'Unit Price',
  totalAmount: 'Total',
  leadTimeDays: 'Lead Time (Days)',
  contactName: 'Contact',
  contactEmail: 'Email',
  userName: 'Username',
  creditLimit: 'Credit Limit',
  expectedRuleVersion: 'Rule Version',
}

export function getColumnLabel(column: string, formatFallback: (key: string) => string): string {
  return COLUMN_LABELS[column] ?? formatFallback(column.replace(/Id$/, ''))
}
