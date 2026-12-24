import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import {
  ALL_API_TAGS,
  API_HEADERS,
  API_PATHS,
  API_TAGS,
  HTTP_METHODS,
  PAGINATION_DEFAULTS,
  PAGINATION_HEADERS,
  type HttpMethod,
} from '../constants/api'
import { type AuthState } from '../redux/slices/authSlice'

export interface CommandRequest {
  path: string
  method: HttpMethod
  body?: unknown
}

export interface PageParams {
  page?: number
  pageSize?: number
}

export interface PaginationMeta {
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

export function buildPageQuery(params?: PageParams): string {
  const page = Math.max(1, params?.page ?? PAGINATION_DEFAULTS.page)
  const pageSize = Math.min(200, Math.max(1, params?.pageSize ?? PAGINATION_DEFAULTS.pageSize))
  return `?page=${page}&pageSize=${pageSize}`
}

export function extractPaginationMeta(headers?: Headers): PaginationMeta | null {
  if (!headers) {
    return null
  }

  const totalCount = Number(headers.get(PAGINATION_HEADERS.totalCount))
  const page = Number(headers.get(PAGINATION_HEADERS.page))
  const pageSize = Number(headers.get(PAGINATION_HEADERS.pageSize))
  const totalPages = Number(headers.get(PAGINATION_HEADERS.totalPages))

  if (
    !Number.isFinite(totalCount) ||
    !Number.isFinite(page) ||
    !Number.isFinite(pageSize) ||
    !Number.isFinite(totalPages) ||
    pageSize <= 0
  ) {
    return null
  }

  return { totalCount, page, pageSize, totalPages }
}

export interface SiteSummary {
  id: string
  kind: string
  name: string
  warehouseId?: string
}

export interface CatalogItem {
  id: string
  sku: string
  name: string
  category: string
  unit: string
  price: number
}

export interface InventoryBalanceRow {
  warehouseId: string
  siteId: string
  productId: string
  onHand: number
  reserved: number
  available: number
}

export interface SupplierSummary {
  id: string
  name: string
  contactName: string
  contactEmail: string
  leadTimeDays: number
  active: boolean
}

export interface PurchaseOrderRow {
  id: string
  supplierId: string
  warehouseId: string
  siteId: string
  productId: string
  orderedQuantity: number
  receivedQuantity: number
  returnedQuantity: number
  netReceived: number
  unitPrice: number
  totalAmount: number
  status: string
}

export interface ApprovalRow {
  id: string
  ruleKind: string
  ruleVersion: number
  value: number
  threshold: number
  status: string
  reason: string
}

export interface UserSummary {
  id: string
  userName: string
  email: string
  role: string
  warehouseId: string | null
  disabled: boolean
}

export interface AiInsightItem {
  label: string
  value: string
  detail: string
}

export interface AiAskResponse {
  intent: string
  source: string
  answer: string
  insights: AiInsightItem[]
}

const baseQuery = fetchBaseQuery({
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

function resolveInvalidatedTags(path: string) {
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
  if (path.startsWith(API_PATHS.purchaseOrders)) {
    return [API_TAGS.purchaseOrders, API_TAGS.balances]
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
    sites: build.query<SiteSummary[], PageParams | void>({
      query: (params) => `${API_PATHS.administrationSites}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.sites],
    }),
    catalog: build.query<CatalogItem[], PageParams | void>({
      query: (params) => `${API_PATHS.catalog}${buildPageQuery(params ?? undefined)}`,
      providesTags: [API_TAGS.catalog],
    }),
    balances: build.query<InventoryBalanceRow[], PageParams | void>({
      query: (params) => `${API_PATHS.inventory}${buildPageQuery(params ?? undefined)}`,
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
    askAi: build.mutation<AiAskResponse, { question: string }>({
      query: (body) => ({ url: API_PATHS.aiAsk, method: HTTP_METHODS.post, body }),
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
