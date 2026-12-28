import { expect, it } from 'vitest'
import { COPY } from '../constants/copy'
import { extractRtkErrorMessage } from './authApi'
import { extractProblemMessage } from './session'

it('extracts field validation messages from problem details', () => {
  expect(
    extractProblemMessage(
      {
        title: 'One or more validation errors occurred.',
        errors: { Password: ['Passwords must be at least 12 characters.'] },
      },
      COPY.requestFailed,
    ),
  ).toBe('Passwords must be at least 12 characters.')
})

it('maps 401 and 403 RTK Query errors to user-friendly messages', () => {
  expect(extractRtkErrorMessage({ status: 401, data: null })).toBe(COPY.sessionExpired)
  expect(extractRtkErrorMessage({ status: 403, data: null })).toBe(COPY.accessDenied)
})
