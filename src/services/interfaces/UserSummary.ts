export interface UserSummary {
  id: string
  userName: string
  email: string
  role: string
  warehouseId: string | null
  disabled: boolean
}
