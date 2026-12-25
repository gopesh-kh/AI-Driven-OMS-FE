import type { AiInsightItem } from './AiInsightItem'
export interface AiAskResponse {
  intent: string
  source: string
  answer: string
  insights: AiInsightItem[]
}
