import { describe, expect, it } from 'vitest'
import { VALIDATION_MESSAGES } from '../constants/validation'
import {
  validateEmail,
  validateLoginPassword,
  validateNewPassword,
  validateResetToken,
  validateUsername,
} from './validation'

describe('auth validation helpers', () => {
  it('validates usernames for length and allowed characters', () => {
    expect(validateUsername('')).toBe(VALIDATION_MESSAGES.usernameRequired)
    expect(validateUsername('ab')).toBe(VALIDATION_MESSAGES.usernameLength)
    expect(validateUsername('bad user!')).toBe(VALIDATION_MESSAGES.usernameFormat)
    expect(validateUsername('gopesh.admin_1')).toBeNull()
  })

  it('validates email format', () => {
    expect(validateEmail('')).toBe(VALIDATION_MESSAGES.emailRequired)
    expect(validateEmail('not-an-email')).toBe(VALIDATION_MESSAGES.emailInvalid)
    expect(validateEmail('gopesh.admin@yopmail.com')).toBeNull()
  })

  it('validates new password length and complexity', () => {
    expect(validateNewPassword('')).toBe(VALIDATION_MESSAGES.passwordRequired)
    expect(validateNewPassword('Short@123')).toBe(VALIDATION_MESSAGES.passwordLength)
    expect(validateNewPassword('alllowercase123!')).toBe(VALIDATION_MESSAGES.passwordComplexity)
    expect(validateNewPassword('Gopesh@12345')).toBeNull()
  })

  it('validates login password and reset token', () => {
    expect(validateLoginPassword('')).toBe(VALIDATION_MESSAGES.passwordRequired)
    expect(validateLoginPassword('anything')).toBeNull()
    expect(validateResetToken('  ')).toBe(VALIDATION_MESSAGES.tokenRequired)
    expect(validateResetToken('token-value')).toBeNull()
  })
})
