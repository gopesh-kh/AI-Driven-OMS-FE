import { OPERATION_TITLES as task } from './copy'

export const RELATED_TASKS: Readonly<Record<string, readonly string[]>> = {
  [task.catalog]: [task.newProduct, task.editProduct, task.stockLimits],
  [task.warehouseDirectory]: [task.createSite, task.archiveSite],
  [task.userDirectory]: [task.changeAccess, task.adminReset],
  [task.supplierDirectory]: [task.newSupplier, task.editSupplier, task.addSupplierPrice],
  [task.purchaseOrders]: [
    task.newPurchaseOrder,
    task.receivePurchaseOrder,
    task.returnPurchaseOrder,
  ],
  [task.salesOrders]: [task.newOrder, task.shipOrder, task.cancelOrder, task.returnOrder],
  [task.customers]: [task.newCustomer, task.editCustomer],
  [task.transfers]: [
    task.newTransfer,
    task.approveTransfer,
    task.dispatchTransfer,
    task.receiveTransfer,
    task.cancelTransfer,
  ],
  [task.cycleCounts]: [task.newCount, task.approveCount],
}
