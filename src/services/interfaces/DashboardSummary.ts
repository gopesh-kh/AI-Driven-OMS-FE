export interface DashboardSummary {
  totalOnHand: number
  totalAvailable: number
  totalReserved: number
  activeProducts: number
  activeSuppliers: number
  pendingApprovals: number
  openPurchaseOrders: number
  openSalesOrders: number
  inTransitTransfers: number
  stockValue: number
  shortages: number
  shippedLast30Days: number
  shippedPrior30Days: number
}
