import {
  CONNECTIVITY_COPY,
  CONNECTIVITY_ERROR_KINDS,
  CONNECTIVITY_STATUS_CODES,
} from '../constants/connectivity'

export function getConnectivityErrorMessage(error: unknown): string | null {
  if (typeof error !== 'object' || error === null || !('status' in error)) {
    return null
  }

  const status = (error as { status: unknown }).status
  if (status === CONNECTIVITY_ERROR_KINDS.fetchError) {
    return CONNECTIVITY_COPY.backendUnreachable
  }
  if (status === CONNECTIVITY_ERROR_KINDS.timeoutError) {
    return CONNECTIVITY_COPY.requestTimeout
  }
  if (status === CONNECTIVITY_STATUS_CODES.badGateway) {
    return CONNECTIVITY_COPY.backendUnreachable
  }
  if (
    status === CONNECTIVITY_STATUS_CODES.serviceUnavailable ||
    status === CONNECTIVITY_STATUS_CODES.gatewayTimeout
  ) {
    return CONNECTIVITY_COPY.serviceUnavailable
  }

  return null
}

export function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false
}
