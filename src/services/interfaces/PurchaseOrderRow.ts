export interface PurchaseOrderRow {
  id: string
  supplierId: string
  warehouseId: string
  siteId: string
  productId: string
  orderedQuantity: number
  receivedQuantity: number
  returnedQuantity: number
  netReceived: number
  unitPrice: number
  totalAmount: number
  status: string
}
