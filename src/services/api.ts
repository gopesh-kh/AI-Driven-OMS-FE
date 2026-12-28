import type { AiAskResponse } from './interfaces/AiAskResponse'
import type { ApprovalRow } from './interfaces/ApprovalRow'
import type { BalanceParams } from './interfaces/BalanceParams'
import type { CatalogItem } from './interfaces/CatalogItem'
import type { CommandRequest } from './interfaces/CommandRequest'
import type { DashboardSummary } from './interfaces/DashboardSummary'
import type { InventoryBalanceRow } from './interfaces/InventoryBalanceRow'
import type {
  CustomerRow,
  CycleCountRow,
  SalesOrderRow,
  TransferRow,
} from './interfaces/LookupViews'
import type { OperationPage } from './interfaces/OperationPage'
import type { PageParams } from './interfaces/PageParams'
import type { PaginationMeta } from './interfaces/PaginationMeta'
import type { PurchaseOrderRow } from './interfaces/PurchaseOrderRow'
import type { SiteSummary } from './interfaces/SiteSummary'
import type { SupplierSummary } from './interfaces/SupplierSummary'
import type { UserSummary } from './interfaces/UserSummary'

export type { AiAskResponse, ApprovalRow, PurchaseOrderRow }
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import {
  ALL_API_TAGS,
  API_HEADERS,
  API_PATHS,
  API_TAGS,
  HTTP_METHODS,
  PAGINATION_DEFAULTS,
  PAGINATION_HEADERS,
} from '../constants/api'
import { CONNECTIVITY_TOAST_COOLDOWN_MS } from '../constants/connectivity'
import { type AuthState } from '../redux/slices/authSlice'
import { getConnectivityErrorMessage } from './connectivity'
import { toast } from './toast'

export function buildPageQuery(params?: PageParams): string {
  const page = Number.isSafeInteger(params?.page)
    ? Math.max(1, params?.page ?? 1)
    : PAGINATION_DEFAULTS.page
  const pageSize = Number.isSafeInteger(params?.pageSize)
    ? Math.min(PAGINATION_DEFAULTS.pageSize, Math.max(1, params?.pageSize ?? 1))
    : PAGINATION_DEFAULTS.pageSize
  return `?page=${page}&pageSize=${pageSize}`
}

export function extractPaginationMeta(headers?: Headers): PaginationMeta | null {
  if (!headers || Object.values(PAGINATION_HEADERS).some((name) => !headers.get(name)?.trim())) {
    return null
  }

  const totalCount = Number(headers.get(PAGINATION_HEADERS.totalCount))
  const page = Number(headers.get(PAGINATION_HEADERS.page))
  const pageSize = Number(headers.get(PAGINATION_HEADERS.pageSize))
  const totalPages = Number(headers.get(PAGINATION_HEADERS.totalPages))

  if (
    ![totalCount, page, pageSize, totalPages].every(Number.isSafeInteger) ||
    totalCount < 0 ||
    page < 1 ||
    totalPages < 0 ||
    pageSize > PAGINATION_DEFAULTS.pageSize ||
    totalPages !== Math.ceil(totalCount / pageSize) ||
    pageSize <= 0
  ) {
    return null
  }

  return { totalCount, page, pageSize, totalPages }
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_PATHS.base,
  credentials: 'same-origin',
  prepareHeaders(headers, { getState }) {
    const state = getState() as { auth?: AuthState }
    const token = state.auth?.accessToken ?? ''
    if (token) {
      headers.set(API_HEADERS.authorization, `${API_HEADERS.bearerPrefix}${token}`)
    }

    return headers
  },
})

let lastConnectivityToastAt = 0

const baseQuery: typeof rawBaseQuery = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions)
  if (result.error) {
    const message = getConnectivityErrorMessage(result.error)
    const now = Date.now()
    if (message && now - lastConnectivityToastAt >= CONNECTIVITY_TOAST_COOLDOWN_MS) {
      lastConnectivityToastAt = now
      toast.error(message)
    }
  }
  return result
}

export function resolveInvalidatedTags(path: string) {
  if (path.startsWith(API_PATHS.administrationSites)) {
    return [API_TAGS.sites]
  }
  if (path.startsWith(API_PATHS.administrationUsers)) {
    return [API_TAGS.users]
  }
  if (path.startsWith(API_PATHS.catalog)) {
    return [API_TAGS.catalog]
  }
  if (path.startsWith(API_PATHS.inventory)) {
    return [API_TAGS.balances]
  }
  if (path.startsWith(API_PATHS.suppliers)) {
    return [API_TAGS.suppliers]
  }
  if (path.startsWith(API_PATHS.customers)) {
    return [API_TAGS.customers]
  }
  if (path.startsWith(API_PATHS.purchaseOrders)) {
    return [API_TAGS.purchaseOrders, API_TAGS.balances]
  }
  if (path.startsWith(API_PATHS.orders)) {
    return [API_TAGS.orders, API_TAGS.balances]
  }
  if (path.startsWith(API_PATHS.transfers)) {
    return [API_TAGS.transfers, API_TAGS.balances]
  }
  if (path.startsWith(API_PATHS.counts) || path.startsWith(API_PATHS.adjustment)) {
    return [API_TAGS.counts, API_TAGS.balances]
  }
  if (path.startsWith(API_PATHS.rules)) {
    return [API_TAGS.approvals]
  }
  return []
}

export const inventoryApi = createApi({
  reducerPath: 'inventoryApi',
  baseQuery,
  tagTypes: [...ALL_API_TAGS],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: (build) => ({
    dashboard: build.query<DashboardSummary, void>({
      query: () => API_PATHS.dashboard,
      providesTags: [...ALL_API_TAGS],
    }),
    sites: build.query<SiteSummary[], PageParams | void>({
      query: (params) => `${API_PATHS.administrationSites}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.sites],
    }),
    catalog: build.query<CatalogItem[], PageParams | void>({
      query: (params) => `${API_PATHS.catalog}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.catalog],
    }),
    balances: build.query<InventoryBalanceRow[], BalanceParams | void>({
      query: (params) => {
        const query = new URLSearchParams(buildPageQuery(params ?? undefined))
        if (params?.productId) {
          query.set('productId', params.productId)
        }
        if (params?.siteId) {
          query.set('siteId', params.siteId)
        }
        return `${API_PATHS.inventory}?${query}`
      },
      providesTags: [API_TAGS.balances],
    }),
    suppliers: build.query<SupplierSummary[], PageParams | void>({
      query: (params) => `${API_PATHS.suppliers}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.suppliers],
    }),
    purchaseOrders: build.query<PurchaseOrderRow[], PageParams | void>({
      query: (params) => `${API_PATHS.purchaseOrders}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.purchaseOrders],
    }),
    approvals: build.query<ApprovalRow[], PageParams | void>({
      query: (params) => `${API_PATHS.rulesApprovals}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.approvals],
    }),
    users: build.query<UserSummary[], PageParams | void>({
      query: (params) => `${API_PATHS.administrationUsers}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.users],
    }),
    salesOrders: build.query<SalesOrderRow[], PageParams | void>({
      query: (params) => `${API_PATHS.orders}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.orders],
    }),
    customers: build.query<CustomerRow[], PageParams | void>({
      query: (params) => `${API_PATHS.customers}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.customers],
    }),
    transfers: build.query<TransferRow[], PageParams | void>({
      query: (params) => `${API_PATHS.transfers}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.transfers],
    }),
    cycleCounts: build.query<CycleCountRow[], PageParams | void>({
      query: (params) => `${API_PATHS.counts}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.counts],
    }),
    askAi: build.mutation<
      AiAskResponse,
      { question: string; warehouseId?: string; horizonDays?: number }
    >({
      query: (body) => ({ url: API_PATHS.aiAsk, method: HTTP_METHODS.post, body }),
    }),
    valuationCsv: build.mutation<string, void>({
      query: () => ({ url: API_PATHS.exportValuation, responseHandler: 'text' }),
    }),
    operationPage: build.query<OperationPage, string>({
      query: (path) => path,
      transformResponse: (rows: Record<string, unknown>[], meta) => ({
        rows,
        pagination: extractPaginationMeta(meta?.response?.headers),
      }),
      providesTags: [API_TAGS.balances],
    }),
    execute: build.mutation<unknown, CommandRequest>({
      query: ({ path, method, body }) => ({ url: path, method, body }),
      invalidatesTags: (_, error, command) => {
        if (error || command.method === HTTP_METHODS.get) {
          return []
        }

        return resolveInvalidatedTags(command.path)
      },
    }),
  }),
})

export const {
  useSitesQuery,
  useCatalogQuery,
  useBalancesQuery,
  useSuppliersQuery,
  usePurchaseOrdersQuery,
  useApprovalsQuery,
  useUsersQuery,
  useAskAiMutation,
  useExecuteMutation,
} = inventoryApi
