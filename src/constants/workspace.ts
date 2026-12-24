export const NAV_GROUP_LABELS = {
  inventory: 'Inventory',
  catalog: 'Catalog',
  warehouses: 'Warehouses',
  suppliers: 'Suppliers',
  purchasing: 'Purchasing',
  governance: 'Approvals & Reports',
  administration: 'Administration',
} as const

export const WORKSPACE_COPY = {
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
  reference: 'Request reference (click Generate ID)',
  archiveSiteId: 'Location to archive',
  changeAccessId: 'User account',
  editProductId: 'Product to edit',
  supplierTargetId: 'Supplier',
  decideApprovalId: 'Pending approval request',
  purchaseOrderId: 'Purchase order',
} as const

export const HIDDEN_AUDIT_COLUMNS = new Set([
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

export const SITE_LOOKUP_COLUMNS = new Set(['siteId', 'warehouseId', 'parentId'])
