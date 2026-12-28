export const CONNECTIVITY_COPY = {
  backendUnreachable:
    'Cannot reach the server right now. Check your connection or make sure the API is running.',
  serviceUnavailable:
    'The server or database is temporarily unavailable. Please try again in a moment.',
  requestTimeout: 'The request took too long. Check your internet connection and try again.',
  browserOffline: 'You appear to be offline. Check your internet connection.',
  browserOnline: 'Back online. Reconnecting to the server…',
} as const

export const CONNECTIVITY_STATUS_CODES = {
  badGateway: 502,
  serviceUnavailable: 503,
  gatewayTimeout: 504,
} as const

export const CONNECTIVITY_ERROR_KINDS = {
  fetchError: 'FETCH_ERROR',
  timeoutError: 'TIMEOUT_ERROR',
} as const

export const CONNECTIVITY_TOAST_COOLDOWN_MS = 5000
