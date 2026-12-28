export interface SalesOrderRow {
  id: string
  customerId: string
  siteId: string
  productId: string
  orderedQuantity: number
  reservedQuantity: number
  shippedQuantity: number
  returnedQuantity: number
  unitPrice: number
  totalAmount: number
  status: string
}

export interface CustomerRow {
  id: string
  name: string | null
  email: string | null
  creditLimit: number
  active: boolean
}

export interface TransferRow {
  id: string
  productId: string
  sourceSiteId: string
  destinationSiteId: string
  requestedQuantity: number
  dispatchedQuantity: number
  receivedQuantity: number
  status: string
}

export interface CycleCountRow {
  id: string
  siteId: string
  productId: string
  snapshotQuantity: number
  countedQuantity: number
  varianceQuantity: number
  reason: string
  status: string
}
