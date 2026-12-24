import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { API_HEADERS, API_PATHS, API_TAGS, HTTP_METHODS, type HttpMethod } from '../constants/api'

export interface CommandRequest {
  path: string
  method: HttpMethod
  body?: unknown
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

let accessToken = ''

export function authorize(token: string) {
  accessToken = token
}

const baseQuery = fetchBaseQuery({
  baseUrl: API_PATHS.base,
  credentials: 'same-origin',
  prepareHeaders(headers) {
    if (accessToken) {
      headers.set(API_HEADERS.authorization, `${API_HEADERS.bearerPrefix}${accessToken}`)
    }

    return headers
  },
})

export const inventoryApi = createApi({
  baseQuery,
  tagTypes: [API_TAGS.sites, API_TAGS.users],
  endpoints: (build) => ({
    sites: build.query<SiteSummary[], void>({
      query: () => API_PATHS.administrationSites,
      providesTags: [API_TAGS.sites],
    }),
    catalog: build.query<CatalogItem[], void>({
      query: () => API_PATHS.catalog,
    }),
    balances: build.query<InventoryBalanceRow[], void>({
      query: () => API_PATHS.inventory,
    }),
    suppliers: build.query<SupplierSummary[], void>({
      query: () => API_PATHS.suppliers,
    }),
    purchaseOrders: build.query<PurchaseOrderRow[], void>({
      query: () => API_PATHS.purchaseOrders,
    }),
    approvals: build.query<ApprovalRow[], void>({
      query: () => API_PATHS.rulesApprovals,
    }),
    users: build.query<UserSummary[], void>({
      query: () => API_PATHS.administrationUsers,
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

        if (command.path.startsWith(API_PATHS.administrationSites)) {
          return [API_TAGS.sites]
        }

        if (command.path.startsWith(API_PATHS.administrationUsers)) {
          return [API_TAGS.users]
        }

        return []
      },
    }),
  }),
})
