import { createLogger, type ProxyOptions } from 'vite'
import { AvailabilityLog } from './src/logging/availability.js'

/** Leave Vite's HTTP 502 handling intact and replace only our proxy's diagnostics. */
export function apiProxy(target: string) {
  const customLogger = createLogger()
  const reportError = customLogger.error.bind(customLogger)
  const handled = new WeakSet<object>()
  const availability = new AvailabilityLog()
  customLogger.error = (message, options) => {
    if (options?.error && handled.has(options.error)) return
    reportError(message, options)
  }
  const options: ProxyOptions = {
    target: new URL(target).origin,
    configure(proxy) {
      proxy.on('error', (error) => {
        handled.add(error)
        const refused = 'code' in error && error.code === 'ECONNREFUSED'
        availability.unavailable(
          refused
            ? 'API connection refused. Start the backend or check API_TARGET in .env.local.'
            : 'API proxy failed. Check backend connectivity and API_TARGET.',
        )
      })
      proxy.on('proxyRes', () => availability.recovered())
    },
  }
  return { customLogger, proxy: { '/api': options } }
}
