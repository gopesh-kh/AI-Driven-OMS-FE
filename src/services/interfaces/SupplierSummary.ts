export interface SupplierSummary {
  id: string
  name: string
  contactName: string | null
  contactEmail: string | null
  leadTimeDays: number
  active: boolean
}
