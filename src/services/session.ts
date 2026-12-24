export interface Session {
  accessToken: string
  role: string
  warehouseId: string | null
}

export interface ForgotPasswordResult {
  message: string
  resetToken?: string | null
}

interface ProblemResponse {
  title?: string
  errors?: Record<string, string[]>
}

export function extractProblemMessage(problem: ProblemResponse | null, fallback: string) {
  if (problem?.errors) {
    const fieldMessages = Object.values(problem.errors).flat().filter(Boolean)
    if (fieldMessages.length > 0) {
      return fieldMessages.join(' ')
    }
  }

  return problem?.title || fallback
}
