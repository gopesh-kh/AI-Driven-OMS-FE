import { useCallback, useState } from 'react'
import { inventoryApi, type AiAskResponse } from '../services/api'
import { AI_COPY } from '../constants/ai'

export interface AskOptions {
  warehouseId?: string
  horizonDays?: number
}

export function useAiPrompt() {
  const [askAi, { isLoading }] = inventoryApi.useAskAiMutation()
  const [response, setResponse] = useState<AiAskResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const clear = useCallback(() => {
    setResponse(null)
    setError(null)
  }, [])

  const ask = useCallback(
    async (rawQuestion: string, options?: AskOptions): Promise<string | null> => {
      const trimmed = rawQuestion.trim()
      setResponse(null)
      setError(null)

      if (trimmed.length < AI_COPY.minLength) {
        const message = AI_COPY.shortQuestionWarning
        setError(message)
        return message
      }
      if (trimmed.length > AI_COPY.maxLength) {
        const message = AI_COPY.longQuestionWarning
        setError(message)
        return message
      }

      const result = await askAi({
        question: trimmed,
        warehouseId: options?.warehouseId || undefined,
        horizonDays: options?.horizonDays,
      })

      if ('error' in result) {
        setError(AI_COPY.requestError)
        return AI_COPY.requestError
      }

      setResponse(result.data)
      return null
    },
    [askAi],
  )

  return { ask, clear, response, error, isLoading }
}
