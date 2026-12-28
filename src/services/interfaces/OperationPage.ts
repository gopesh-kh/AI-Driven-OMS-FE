import type { PaginationMeta } from './PaginationMeta'

export interface OperationPage {
  rows: Record<string, unknown>[]
  pagination: PaginationMeta | null
}
