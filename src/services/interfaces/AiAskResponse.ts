import type { AiDataTable } from './AiDataTable'
import type { AiInsightItem } from './AiInsightItem'
export interface AiAskResponse {
  intent: string
  source: string
  answer: string
  insights: AiInsightItem[]
  dataTable?: AiDataTable | null
  summary?: string | null
}
