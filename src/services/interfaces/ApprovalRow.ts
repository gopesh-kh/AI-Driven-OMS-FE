export interface ApprovalRow {
  id: string
  ruleKind: string
  ruleVersion: number
  value: number
  threshold: number
  status: string
  reason: string
}
