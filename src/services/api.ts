import { configureStore } from '@reduxjs/toolkit'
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

export const store = configureStore({
  reducer: { [inventoryApi.reducerPath]: inventoryApi.reducer },
  middleware: (defaults) => defaults().concat(inventoryApi.middleware),
  devTools: false,
})
