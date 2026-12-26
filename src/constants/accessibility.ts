import { OPERATION_TITLES } from './copy'

import { REPORTING } from './reporting'
export const PAGE_DESCRIPTIONS: Record<string, string> = {
  [OPERATION_TITLES.stockBalances]:
    'See stock on hand, held for orders, and available by location.',
  [OPERATION_TITLES.stockLedger]: 'See when stock changed and why.',
  [OPERATION_TITLES.openingStock]: 'Enter the quantity already at this location.',
  [OPERATION_TITLES.reserveStock]:
    'Hold available units for an upcoming order or warehouse transfer so they cannot be allocated twice.',
  [OPERATION_TITLES.releaseStock]:
    'Return previously reserved units back to available stock when a reservation is cancelled.',
  [OPERATION_TITLES.catalog]: 'Find products, units and prices.',
  [OPERATION_TITLES.newProduct]:
    'Add a new product SKU to the catalog so it can be stocked, priced by suppliers, and ordered.',
  [OPERATION_TITLES.editProduct]:
    'Update an existing product name, category, unit, or selling price (its original SKU stays locked).',
  [OPERATION_TITLES.stockLimits]:
    'Configure safety, reorder, and maximum stock levels for a product in a specific warehouse.',
  [OPERATION_TITLES.warehouseDirectory]: 'Find your warehouses and storage locations.',
  [OPERATION_TITLES.createSite]:
    'Create a new top-level warehouse, a zone inside a warehouse, or a bin/location inside a zone.',
  [OPERATION_TITLES.archiveSite]:
    'Soft-archive an empty leaf location while preserving all historical movements and audit logs.',
  [OPERATION_TITLES.supplierDirectory]: 'Find supplier contacts and delivery times.',
  [OPERATION_TITLES.newSupplier]:
    'Register a new supplier with contact details and expected lead time in days.',
  [OPERATION_TITLES.editSupplier]: 'Update supplier contact information or adjust their lead time.',
  [OPERATION_TITLES.addSupplierPrice]:
    'Set an effective-dated unit purchase price for a supplier and product.',
  [OPERATION_TITLES.purchaseOrders]: 'Follow purchase orders from draft to delivery.',
  [OPERATION_TITLES.newPurchaseOrder]:
    'Choose a supplier, delivery location, product and quantity.',
  [OPERATION_TITLES.submitPurchaseOrder]:
    'Submit a draft purchase order to enter the administrator approval queue.',
  [OPERATION_TITLES.approvePurchaseOrder]:
    'Approve a submitted purchase order (Admin access required).',
  [OPERATION_TITLES.sendPurchaseOrder]:
    'Mark an approved purchase order as sent to the supplier so goods can be received.',
  [OPERATION_TITLES.receivePurchaseOrder]:
    'Enter the quantity that arrived for this purchase order.',
  [OPERATION_TITLES.returnPurchaseOrder]:
    'Return defective or unwanted units back to the supplier against previously received stock.',
  [OPERATION_TITLES.rulesDirectory]:
    'Review versioned business rules controlling approvals, thresholds, tolerances, and SLA windows.',
  [OPERATION_TITLES.publishRule]:
    'Publish a new rule version. Previous active versions are kept in history for auditability.',
  [OPERATION_TITLES.evaluateRule]:
    'Check whether a value exceeds the active rule threshold and queue an approval request if needed.',
  [OPERATION_TITLES.approvalQueue]: 'Review requests that need approval.',
  [OPERATION_TITLES.decideApproval]:
    'Approve or reject a pending request using its current rule version to prevent stale decisions.',
  [OPERATION_TITLES.userDirectory]:
    'See every registered user account, email, assigned role, warehouse scope, and status.',
  [OPERATION_TITLES.changeAccess]:
    'Assign roles (Admin, WarehouseAdmin, Buyer, Seller, User), warehouse scope, or disable an account.',
  [OPERATION_TITLES.transfers]: 'Track stock moving between warehouses.',
  [OPERATION_TITLES.approveTransfer]:
    'Approve transfer using the record identifiers from the relevant list.',
  [OPERATION_TITLES.cancelTransfer]:
    'Release the reservation before dispatch. In-transit transfers cannot be cancelled.',
  [OPERATION_TITLES.dispatchTransfer]:
    'Dispatch transfer using the record identifiers from the relevant list.',
  [OPERATION_TITLES.receiveTransfer]:
    'Receive transfer using the record identifiers from the relevant list.',
  [OPERATION_TITLES.newOrder]:
    'Choose the customer, product and location. The order needs enough available stock.',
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
  [OPERATION_TITLES.newCount]: 'Enter the quantity you counted at the location.',
  [OPERATION_TITLES.approveCount]:
    'Approve count using the record identifiers from the relevant list.',
  [OPERATION_TITLES.adminReset]:
    'Verify the account owner before issuing a code. Deliver it privately and leave this page to clear it.',
  [OPERATION_TITLES.newTransfer]: 'Choose where the stock leaves and where it should arrive.',
  [OPERATION_TITLES.customers]: 'Find customers and their credit limits.',
  [OPERATION_TITLES.newCustomer]: 'Register a new customer with email and credit limit.',
  [OPERATION_TITLES.salesOrders]: 'See orders, stock held for them and shipments.',
  [OPERATION_TITLES.cycleCounts]: 'Review counted quantities and changes awaiting approval.',
  [OPERATION_TITLES.auditHistory]: 'See who changed an inventory record and when.',
  [OPERATION_TITLES.activityReport]: REPORTING.activityHelp,
  [OPERATION_TITLES.supplierReport]: REPORTING.supplierHelp,
  [OPERATION_TITLES.valuationReport]: 'See the value of stock by product and warehouse.',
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
