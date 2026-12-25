export interface InventoryBalanceRow {
  warehouseId: string
  siteId: string
  productId: string
  onHand: number
  reserved: number
  available: number
}
