import { VALIDATION_MESSAGES, VALIDATION_RULES } from '../constants/validation'

export type FieldErrors = Record<string, string>

export function validateUsername(raw: string): string | null {
  const value = raw.trim()
  if (!value) {
    return VALIDATION_MESSAGES.usernameRequired
  }
  if (
    value.length < VALIDATION_RULES.usernameMinLength ||
    value.length > VALIDATION_RULES.usernameMaxLength
  ) {
    return VALIDATION_MESSAGES.usernameLength
  }
  if (!VALIDATION_RULES.usernamePattern.test(value)) {
    return VALIDATION_MESSAGES.usernameFormat
  }
  return null
}

export function validateEmail(raw: string): string | null {
  const value = raw.trim()
  if (!value) {
    return VALIDATION_MESSAGES.emailRequired
  }
  if (value.length > VALIDATION_RULES.emailMaxLength) {
    return VALIDATION_MESSAGES.emailLength
  }
  if (!VALIDATION_RULES.emailPattern.test(value)) {
    return VALIDATION_MESSAGES.emailInvalid
  }
  return null
}

export function validateNewPassword(raw: string): string | null {
  if (!raw) {
    return VALIDATION_MESSAGES.passwordRequired
  }
  if (raw.length < VALIDATION_RULES.passwordMinLength) {
    return VALIDATION_MESSAGES.passwordLength
  }
  if (
    !VALIDATION_RULES.uppercasePattern.test(raw) ||
    !VALIDATION_RULES.lowercasePattern.test(raw) ||
    !VALIDATION_RULES.digitPattern.test(raw) ||
    !VALIDATION_RULES.symbolPattern.test(raw)
  ) {
    return VALIDATION_MESSAGES.passwordComplexity
  }
  return null
}

export function validateLoginPassword(raw: string): string | null {
  return raw ? null : VALIDATION_MESSAGES.passwordRequired
}

export function validateResetToken(raw: string): string | null {
  const value = raw.trim()
  if (!value) {
    return VALIDATION_MESSAGES.tokenRequired
  }
  if (value.length > VALIDATION_RULES.tokenMaxLength) {
    return VALIDATION_MESSAGES.tokenLength
  }
  return null
}
