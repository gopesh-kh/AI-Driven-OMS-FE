import { createContext, useContext } from 'react'
import type { AiAskResponse } from '../services/api'
export const InsightContext = createContext<{
  pinned: AiAskResponse | null
  pin: (response: AiAskResponse | null) => void
}>({ pinned: null, pin: () => undefined })
export const usePinnedInsight = () => useContext(InsightContext)
