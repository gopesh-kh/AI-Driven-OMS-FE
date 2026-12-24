import type { HealthResponse } from './interfaces/HealthResponse'
import { AvailabilityLog } from '../logging/availability'

const unavailable = 'API unavailable'
const databaseOffline = 'Database unavailable'

/** Distinguish transport failures from a reachable API reporting database downtime. */
export class HealthClient {
  private readonly log = new AvailabilityLog()
  async check(signal: AbortSignal) {
    try {
      const response = await fetch('/api/v1/health', { signal })
      if (!response.ok && response.status !== 503) {
        this.log.unavailable('Health check failed (HTTP ' + response.status + '). Check the API.')
        return response.status === 502 && import.meta.env.DEV
          ? 'API unavailable. Start the backend and check again.'
          : unavailable
      }
      const data: HealthResponse = await response.json()
      if (typeof data?.databaseConnected !== 'boolean') throw new Error('Invalid health response')
      if (response.status === 503 || !data.databaseConnected) {
        this.log.unavailable(databaseOffline)
        return databaseOffline
      }
      this.log.recovered()
      return 'Connected'
    } catch {
      signal.throwIfAborted()
      this.log.unavailable('Health check unavailable. Check connectivity and the API response.')
      return unavailable
    }
  }
}
