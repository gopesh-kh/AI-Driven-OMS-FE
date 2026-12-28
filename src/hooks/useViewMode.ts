import { useState } from 'react'

export type DataViewMode = 'table' | 'cards'

export function useViewMode(initialMode: DataViewMode = 'table') {
  const [viewMode, setViewMode] = useState<DataViewMode>(initialMode)

  return {
    viewMode,
    setViewMode,
    isTable: viewMode === 'table',
    isCards: viewMode === 'cards',
  }
}
