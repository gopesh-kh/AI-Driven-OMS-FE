import { OPERATION_TITLES } from './copy'

import { REPORTING } from './reporting'
export const PAGE_DESCRIPTIONS: Record<string, string> = {
  [OPERATION_TITLES.stockBalances]:
    'See how many units are physically on hand, reserved for orders or transfers, and available to use at each warehouse location.',
  [OPERATION_TITLES.stockLedger]:
    'View the complete append-only audit trail of every stock receipt, reservation, release, and opening balance.',
  [OPERATION_TITLES.openingStock]:
    'Record the initial starting quantity of a product at a specific bin or location. Use a unique reference ID to prevent double entry.',
  [OPERATION_TITLES.reserveStock]:
    'Hold available units for an upcoming order or warehouse transfer so they cannot be allocated twice.',
  [OPERATION_TITLES.releaseStock]:
    'Return previously reserved units back to available stock when a reservation is cancelled.',
  [OPERATION_TITLES.catalog]:
    'Browse all products, SKUs, categories, units of measure, and selling prices.',
  [OPERATION_TITLES.newProduct]:
    'Add a new product SKU to the catalog so it can be stocked, priced by suppliers, and ordered.',
  [OPERATION_TITLES.editProduct]:
    'Update an existing product name, category, unit, or selling price (its original SKU stays locked).',
  [OPERATION_TITLES.stockLimits]:
    'Configure safety, reorder, and maximum stock levels for a product in a specific warehouse.',
  [OPERATION_TITLES.warehouseDirectory]:
    'Inspect the full hierarchy of warehouses, zones, and storage bins/locations you are authorized to access.',
  [OPERATION_TITLES.createSite]:
    'Create a new top-level warehouse, a zone inside a warehouse, or a bin/location inside a zone.',
  [OPERATION_TITLES.archiveSite]:
    'Soft-archive an empty leaf location while preserving all historical movements and audit logs.',
  [OPERATION_TITLES.supplierDirectory]:
    'Review active suppliers, contacts, and standard delivery lead times.',
  [OPERATION_TITLES.newSupplier]:
    'Register a new supplier with contact details and expected lead time in days.',
  [OPERATION_TITLES.editSupplier]: 'Update supplier contact information or adjust their lead time.',
  [OPERATION_TITLES.addSupplierPrice]:
    'Set an effective-dated unit purchase price for a supplier and product.',
  [OPERATION_TITLES.purchaseOrders]:
    'Track every purchase order from draft through approval, sending, partial receipt, and returns.',
  [OPERATION_TITLES.newPurchaseOrder]:
    'Create a draft purchase order specifying the supplier, receiving location, product, quantity, and unit price.',
  [OPERATION_TITLES.submitPurchaseOrder]:
    'Submit a draft purchase order to enter the administrator approval queue.',
  [OPERATION_TITLES.approvePurchaseOrder]:
    'Approve a submitted purchase order (Administrator access required).',
  [OPERATION_TITLES.sendPurchaseOrder]:
    'Mark an approved purchase order as sent to the supplier so goods can be received.',
  [OPERATION_TITLES.receivePurchaseOrder]:
    'Record a partial or full delivery against a sent purchase order at zero excess tolerance.',
  [OPERATION_TITLES.returnPurchaseOrder]:
    'Return defective or unwanted units back to the supplier against previously received stock.',
  [OPERATION_TITLES.rulesDirectory]:
    'Review versioned business rules controlling approvals, thresholds, tolerances, and SLA windows.',
  [OPERATION_TITLES.publishRule]:
    'Publish a new rule version. Previous active versions are kept in history for auditability.',
  [OPERATION_TITLES.evaluateRule]:
    'Check whether a value exceeds the active rule threshold and queue an approval request if needed.',
  [OPERATION_TITLES.approvalQueue]:
    'View all pending, approved, and rejected governance requests requiring attention.',
  [OPERATION_TITLES.decideApproval]:
    'Approve or reject a pending request using its current rule version to prevent stale decisions.',
  [OPERATION_TITLES.userDirectory]:
    'See every registered user account, email, assigned role, warehouse scope, and status.',
  [OPERATION_TITLES.changeAccess]:
    'Assign roles (Administrator, WarehouseManager, ProcurementOfficer, SalesExecutive, Auditor), warehouse scope, or disable an account.',
  [OPERATION_TITLES.transfers]:
    'Monitor inter-warehouse stock transfers, in-transit shipments, and any quantity discrepancies.',
  [OPERATION_TITLES.approveTransfer]:
    'Approve transfer using the record identifiers from the relevant list.',
  [OPERATION_TITLES.cancelTransfer]:
    'Release the reservation before dispatch. In-transit transfers cannot be cancelled.',
  [OPERATION_TITLES.dispatchTransfer]:
    'Dispatch transfer using the record identifiers from the relevant list.',
  [OPERATION_TITLES.receiveTransfer]:
    'Receive transfer using the record identifiers from the relevant list.',
  [OPERATION_TITLES.newOrder]:
    'Create sales order using the record identifiers from the relevant list.',
  [OPERATION_TITLES.allocateOrder]: 'Reserve a replenished backorder for the selected sales order.',
  [OPERATION_TITLES.cancelOrder]: 'Cancel unshipped quantities for the selected sales order.',
  [OPERATION_TITLES.dispatchOrder]: 'Ship part of a reservation for the selected sales order.',
  [OPERATION_TITLES.returnOrder]: 'Return previously shipped items for the selected sales order.',
  [OPERATION_TITLES.editCustomer]: 'Update protected contact and credit details.',
  [OPERATION_TITLES.pickOrder]: 'Confirm items picked from the reservation.',
  [OPERATION_TITLES.packOrder]: 'Pack previously picked units.',
  [OPERATION_TITLES.writeOff]: 'Accept damaged goods without returning them to saleable stock.',
  [OPERATION_TITLES.adjustment]:
    'Enter the physical quantity with a damage, loss or recount reason. Changes require approval.',
  [OPERATION_TITLES.shipOrder]: 'Ship order using the record identifiers from the relevant list.',
  [OPERATION_TITLES.newCount]:
    'Record cycle count using the record identifiers from the relevant list.',
  [OPERATION_TITLES.approveCount]:
    'Approve count using the record identifiers from the relevant list.',
  [OPERATION_TITLES.adminReset]:
    'Verify the account owner before issuing a code. Deliver it privately and leave this page to clear it.',
  [OPERATION_TITLES.newTransfer]:
    'Request a stock transfer between two different warehouse locations.',
  [OPERATION_TITLES.customers]:
    'View customers and their configured credit limits for sales order checks.',
  [OPERATION_TITLES.newCustomer]: 'Register a new customer with email and credit limit.',
  [OPERATION_TITLES.salesOrders]:
    'Track customer sales orders, reserved quantities, back-orders, and shipments.',
  [OPERATION_TITLES.cycleCounts]:
    'Review physical cycle counts, snapshot comparisons, variances, and approval statuses.',
  [OPERATION_TITLES.auditHistory]:
    'Inspect the append-only, non-sensitive audit history of inventory changes.',
  [OPERATION_TITLES.activityReport]: REPORTING.activityHelp,
  [OPERATION_TITLES.supplierReport]: REPORTING.supplierHelp,
  [OPERATION_TITLES.valuationReport]:
    'View current stock valuation by product and warehouse based on unit selling price.',
}

export const A11Y_COPY = {
  skipToMain: 'Skip to main content',
  sidebarNav: 'Primary workspace navigation',
  mobileMenuToggle: 'Toggle navigation menu',
  closeMenu: 'Close navigation menu',
  generateReference: 'Generate ID',
  welcomeTagline:
    'Monitor stock levels across warehouses, manage suppliers and purchase orders, enforce approval rules, and control team roles — all in one workspace.',
  quickStartTitle: 'Quick actions',
  yesLabel: 'Yes',
  noLabel: 'No',
  noDescription: 'Select an option or fill out the form below.',
} as const
