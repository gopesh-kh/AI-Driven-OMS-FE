import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { auth, type Session } from '../services/session'
import { inventoryApi } from '../services/api'
import { useAppDispatch } from '../redux/hooks'
import { clearAuth, setAccessToken } from '../redux/slices/authSlice'
import { toast } from '../services/toast'
import { COPY, FIELD_NAMES } from '../constants/copy'
import { VALIDATION_MESSAGES } from '../constants/validation'
import { AUTH_MODES, type AuthMode } from '../types/enums/authMode'
import {
  validateEmail,
  validateLoginPassword,
  validateNewPassword,
  validateResetToken,
  validateUsername,
  type FieldErrors,
} from '../helpers/validation'
import { Workspace } from './Workspace'
import { BrandLogo } from './BrandLogo'
import { ThemeSwitch } from './ThemeSwitch'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { FieldError } from './ui/field-error'
import { Input } from './ui/input'
import { Button } from './ui/button'

function collectErrors(mode: AuthMode, form: FormData): FieldErrors {
  const errors: FieldErrors = {}
  const set = (field: string, message: string | null) => {
    if (message) errors[field] = message
  }

  if (mode === AUTH_MODES.login) {
    set(FIELD_NAMES.username, validateUsername(String(form.get(FIELD_NAMES.username) ?? '')))
    set(FIELD_NAMES.password, validateLoginPassword(String(form.get(FIELD_NAMES.password) ?? '')))
  } else if (mode === AUTH_MODES.signup) {
    set(FIELD_NAMES.username, validateUsername(String(form.get(FIELD_NAMES.username) ?? '')))
    set(FIELD_NAMES.email, validateEmail(String(form.get(FIELD_NAMES.email) ?? '')))
    set(FIELD_NAMES.password, validateNewPassword(String(form.get(FIELD_NAMES.password) ?? '')))
  } else if (mode === AUTH_MODES.forgot) {
    set(FIELD_NAMES.email, validateEmail(String(form.get(FIELD_NAMES.email) ?? '')))
  } else {
    set(FIELD_NAMES.email, validateEmail(String(form.get(FIELD_NAMES.email) ?? '')))
    set(FIELD_NAMES.token, validateResetToken(String(form.get(FIELD_NAMES.token) ?? '')))
    set(
      FIELD_NAMES.newPassword,
      validateNewPassword(String(form.get(FIELD_NAMES.newPassword) ?? '')),
    )
  }

  return errors
}

export function Identity() {
  const dispatch = useAppDispatch()
  const [session, setSession] = useState<Session | null>(null)
  const [busy, setBusy] = useState(true)
  const [mode, setMode] = useState<AuthMode>(AUTH_MODES.login)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [notice, setNotice] = useState('')
  const [resetEmail, setResetEmail] = useState('')
  const [prefilledToken, setPrefilledToken] = useState('')

  const applySession = useCallback(
    (value: Session | null) => {
      if (value?.accessToken) {
        dispatch(setAccessToken(value.accessToken))
      } else {
        dispatch(clearAuth())
      }
      dispatch(inventoryApi.util.resetApiState())
      setSession(value)
    },
    [dispatch],
  )

  function clearFieldError(field: string) {
    setFieldErrors((previous) => {
      if (!previous[field]) {
        return previous
      }
      const next = { ...previous }
      delete next[field]
      return next
    })
    setError('')
  }

  function switchMode(nextMode: AuthMode, nextNotice = '') {
    setMode(nextMode)
    setError('')
    setFieldErrors({})
    setNotice(nextNotice)
  }

  useEffect(() => {
    auth
      .refresh()
      .then(applySession)
      .catch(() => applySession(null))
      .finally(() => setBusy(false))
  }, [applySession])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const validationErrors = collectErrors(mode, form)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      setError(VALIDATION_MESSAGES.fixHighlightedFields)
      toast.warning(Object.values(validationErrors)[0])
      return
    }

    setBusy(true)
    setError('')
    setFieldErrors({})
    setNotice('')

    try {
      if (mode === AUTH_MODES.signup) {
        const username = String(form.get(FIELD_NAMES.username) ?? '').trim()
        const email = String(form.get(FIELD_NAMES.email) ?? '').trim()
        const password = String(form.get(FIELD_NAMES.password) ?? '')
        await auth.register(username, email, password)
        toast.success(COPY.signUpSuccess)
        switchMode(AUTH_MODES.login, COPY.signUpSuccess)
        return
      }

      if (mode === AUTH_MODES.forgot) {
        const email = String(form.get(FIELD_NAMES.email) ?? '').trim()
        const result = await auth.forgotPassword(email)
        setResetEmail(email)
        setPrefilledToken(result.resetToken ?? '')
        const message = result.resetToken ? COPY.localResetTokenHint : COPY.forgotPasswordSent
        if (result.resetToken) {
          toast.warning(message)
        } else {
          toast.info(message)
        }
        switchMode(AUTH_MODES.reset, message)
        return
      }

      if (mode === AUTH_MODES.reset) {
        const email = String(form.get(FIELD_NAMES.email) ?? '').trim()
        const token = String(form.get(FIELD_NAMES.token) ?? '').trim()
        const newPassword = String(form.get(FIELD_NAMES.newPassword) ?? '')
        await auth.resetPassword(email, token, newPassword)
        setPrefilledToken('')
        toast.success(COPY.passwordResetSuccess)
        switchMode(AUTH_MODES.login, COPY.passwordResetSuccess)
        return
      }

      const username = String(form.get(FIELD_NAMES.username) ?? '').trim()
      const password = String(form.get(FIELD_NAMES.password) ?? '')
      applySession(await auth.login(username, password))
      toast.success(COPY.login)
    } catch (caught) {
      const message = caught instanceof Error && caught.message ? caught.message : COPY.failed
      setError(message)
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  if (session) {
    return (
      <Workspace
        session={session}
        onLogout={() =>
          auth
            .logout()
            .then(() => {
              applySession(null)
              toast.info(COPY.logout)
            })
            .catch((caught) => {
              const message =
                caught instanceof Error && caught.message ? caught.message : COPY.failed
              setError(message)
              toast.error(message)
            })
        }
      />
    )
  }

  const titleByMode: Record<AuthMode, string> = {
    login: COPY.login,
    signup: COPY.signUp,
    forgot: COPY.forgotPassword,
    reset: COPY.resetPassword,
  }

  const descriptionByMode: Record<AuthMode, string> = {
    login: COPY.signInHelp,
    signup: COPY.passwordHelp,
    forgot: COPY.forgotPasswordHelp,
    reset: COPY.resetPasswordHelp,
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between border-b bg-card px-6 py-3">
        <BrandLogo />
        <ThemeSwitch />
      </header>
      <div className="px-4 py-10">
        <Card className="mx-auto max-w-md shadow-xs">
          <CardHeader>
            <CardTitle className="text-2xl">{titleByMode[mode]}</CardTitle>
            <CardDescription>{descriptionByMode[mode]}</CardDescription>
          </CardHeader>
          <CardContent>
            <form key={mode} noValidate onSubmit={handleSubmit} className="grid gap-5">
              {(mode === AUTH_MODES.login || mode === AUTH_MODES.signup) && (
                <label>
                  {COPY.username}
                  <Input
                    required
                    name={FIELD_NAMES.username}
                    autoComplete="username"
                    aria-invalid={Boolean(fieldErrors[FIELD_NAMES.username])}
                    onChange={() => clearFieldError(FIELD_NAMES.username)}
                  />
                  <FieldError message={fieldErrors[FIELD_NAMES.username]} />
                </label>
              )}

              {(mode === AUTH_MODES.signup ||
                mode === AUTH_MODES.forgot ||
                mode === AUTH_MODES.reset) && (
                <label>
                  {COPY.email}
                  <Input
                    required
                    type="email"
                    name={FIELD_NAMES.email}
                    defaultValue={mode === AUTH_MODES.reset ? resetEmail : undefined}
                    autoComplete="email"
                    aria-invalid={Boolean(fieldErrors[FIELD_NAMES.email])}
                    onChange={() => clearFieldError(FIELD_NAMES.email)}
                  />
                  <FieldError message={fieldErrors[FIELD_NAMES.email]} />
                </label>
              )}

              {mode === AUTH_MODES.reset && (
                <label>
                  {COPY.resetToken}
                  <Input
                    required
                    name={FIELD_NAMES.token}
                    defaultValue={prefilledToken || undefined}
                    autoComplete="one-time-code"
                    aria-invalid={Boolean(fieldErrors[FIELD_NAMES.token])}
                    onChange={() => clearFieldError(FIELD_NAMES.token)}
                  />
                  <FieldError message={fieldErrors[FIELD_NAMES.token]} />
                </label>
              )}

              {(mode === AUTH_MODES.login || mode === AUTH_MODES.signup) && (
                <label>
                  {COPY.password}
                  <Input
                    required
                    type="password"
                    name={FIELD_NAMES.password}
                    autoComplete={mode === AUTH_MODES.signup ? 'new-password' : 'current-password'}
                    aria-invalid={Boolean(fieldErrors[FIELD_NAMES.password])}
                    onChange={() => clearFieldError(FIELD_NAMES.password)}
                  />
                  <FieldError message={fieldErrors[FIELD_NAMES.password]} />
                </label>
              )}

              {mode === AUTH_MODES.reset && (
                <label>
                  {COPY.newPassword}
                  <Input
                    required
                    type="password"
                    name={FIELD_NAMES.newPassword}
                    autoComplete="new-password"
                    aria-invalid={Boolean(fieldErrors[FIELD_NAMES.newPassword])}
                    onChange={() => clearFieldError(FIELD_NAMES.newPassword)}
                  />
                  <FieldError message={fieldErrors[FIELD_NAMES.newPassword]} />
                </label>
              )}

              {notice && (
                <p role="status" className="text-muted-foreground text-sm">
                  {notice}
                </p>
              )}

              {error && (
                <p role="alert" className="text-destructive text-sm">
                  {error}
                </p>
              )}

              <Button disabled={busy}>{busy ? COPY.loading : titleByMode[mode]}</Button>

              <div className="grid gap-2">
                {mode === AUTH_MODES.login && (
                  <>
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={() => switchMode(AUTH_MODES.signup)}
                    >
                      {COPY.signUpLink}
                    </Button>
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={() => switchMode(AUTH_MODES.forgot)}
                    >
                      {COPY.forgotPasswordLink}
                    </Button>
                  </>
                )}

                {mode !== AUTH_MODES.login && (
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => switchMode(AUTH_MODES.login)}
                  >
                    {COPY.backToLogin}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
