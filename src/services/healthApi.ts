import { inventoryApi } from './api'
import type { HealthResponse } from './interfaces/HealthResponse'

export const healthApi = inventoryApi.injectEndpoints({
  endpoints: (build) => ({
    healthCheck: build.query<HealthResponse, void>({
      query: () => 'health',
    }),
  }),
})

export const { useHealthCheckQuery } = healthApi
