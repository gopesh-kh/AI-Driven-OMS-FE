import { HTTP_STATUS } from '../constants/api'
import { COPY } from '../constants/copy'
import { extractProblemMessage } from './session'

interface ProblemLike {
  title?: string
  errors?: Record<string, string[]>
}

export function extractRtkErrorMessage(
  error: unknown,
  fallback: string = COPY.requestFailed,
): string {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status: unknown }).status
    if (status === HTTP_STATUS.unauthorized) {
      return COPY.sessionExpired
    }
    if (status === HTTP_STATUS.forbidden) {
      return COPY.accessDenied
    }
    const data = 'data' in error ? (error as { data: unknown }).data : null
    if (typeof data === 'object' && data !== null) {
      return extractProblemMessage(data as ProblemLike, fallback)
    }
  }

  return error instanceof Error && error.message ? error.message : fallback
}
