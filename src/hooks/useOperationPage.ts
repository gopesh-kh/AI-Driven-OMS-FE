import { useState } from 'react'
import { OPERATION_TITLES } from '../constants/copy'
import { HTTP_METHODS, PAGINATION_DEFAULTS } from '../constants/api'
import { TABLE_PAGE_SIZES } from '../constants/table'
import { pagePath } from '../helpers/pagePath'
import { inventoryApi } from '../services/api'
import type { Operation } from '../services/interfaces/Operation'

const SERVER_PAGED_TITLES: ReadonlySet<string> = new Set([
  OPERATION_TITLES.stockBalances,
  OPERATION_TITLES.stockLedger,
  OPERATION_TITLES.auditHistory,
])

export function useOperationPage(operation: Operation) {
  const enabled = operation.method === HTTP_METHODS.get && SERVER_PAGED_TITLES.has(operation.title)
  const [page, setPage] = useState<number>(PAGINATION_DEFAULTS.page)
  const [pageSize, setPageSize] = useState<number>(TABLE_PAGE_SIZES[0])
  const result = inventoryApi.useOperationPageQuery(pagePath(operation.path, page, pageSize), {
    skip: !enabled,
    refetchOnMountOrArgChange: true,
  })

  return {
    enabled,
    result,
    changePage: setPage,
    changeSize: (size: number) => {
      setPageSize(size)
      setPage(PAGINATION_DEFAULTS.page)
    },
  }
}
