import { afterEach, expect, it, vi } from 'vitest'
import { API_PATHS } from '../constants/api'
import { COPY } from '../constants/copy'
import { auth, extractProblemMessage } from './session'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('sends sign-up details without an invitation code', async () => {
  const send = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
  vi.stubGlobal('fetch', send)
  await auth.register('newuser', 'newuser@example.test', 'StrongPass!123')
  expect(send).toHaveBeenCalledWith(
    `${API_PATHS.authRoot}${API_PATHS.authRegister}`,
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        username: 'newuser',
        email: 'newuser@example.test',
        password: 'StrongPass!123',
      }),
    }),
  )
})

it('requests a password reset token by email', async () => {
  const send = vi.fn().mockResolvedValue(Response.json({ message: 'ok', resetToken: 'tok-123' }))
  vi.stubGlobal('fetch', send)
  const result = await auth.forgotPassword('newuser@example.test')
  expect(result.resetToken).toBe('tok-123')
  expect(send).toHaveBeenCalledWith(
    `${API_PATHS.authRoot}${API_PATHS.authForgotPassword}`,
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ email: 'newuser@example.test' }),
    }),
  )
})

it('submits a password reset with token and new password', async () => {
  const send = vi.fn().mockResolvedValue(new Response(null, { status: 204 }))
  vi.stubGlobal('fetch', send)
  await auth.resetPassword('newuser@example.test', 'tok-123', 'NextPass!456')
  expect(send).toHaveBeenCalledWith(
    `${API_PATHS.authRoot}${API_PATHS.authResetPassword}`,
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        email: 'newuser@example.test',
        token: 'tok-123',
        newPassword: 'NextPass!456',
      }),
    }),
  )
})

it('rejects revoked sessions', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 401 })))
  await expect(auth.refresh()).rejects.toThrow(COPY.sessionExpired)
})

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
