import { useEffect, useState, type FormEvent } from 'react'
import { auth, type Session } from '../services/session'
import { authorize, inventoryApi } from '../services/api'
import { store } from '../redux/store'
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
import { Boxes } from 'lucide-react'
import { Workspace } from './Workspace'
import { ThemeSwitch } from './ThemeSwitch'
import { DASHBOARD_COPY } from '../constants/dashboard'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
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
  } else if (mode === 'signup') {
    set(FIELD_NAMES.username, validateUsername(String(form.get(FIELD_NAMES.username) ?? '')))
    set(FIELD_NAMES.email, validateEmail(String(form.get(FIELD_NAMES.email) ?? '')))
    set(FIELD_NAMES.password, validateNewPassword(String(form.get(FIELD_NAMES.password) ?? '')))
  } else if (mode === 'forgot') {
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
  const [session, setSession] = useState<Session | null>(null)
  const [busy, setBusy] = useState(true)
  const [mode, setMode] = useState<AuthMode>('login')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [notice, setNotice] = useState('')
  const [resetEmail, setResetEmail] = useState('')
  const [prefilledToken, setPrefilledToken] = useState('')

  function applySession(value: Session | null) {
    authorize(value?.accessToken ?? '')
    store.dispatch(inventoryApi.util.resetApiState())
    setSession(value)
  }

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
  }, [])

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
      if (mode === 'signup') {
        const username = String(form.get(FIELD_NAMES.username) ?? '').trim()
        const email = String(form.get(FIELD_NAMES.email) ?? '').trim()
        const password = String(form.get(FIELD_NAMES.password) ?? '')
        await auth.register(username, email, password)
        toast.success(COPY.signUpSuccess)
        switchMode('login', COPY.signUpSuccess)
        return
      }

      if (mode === 'forgot') {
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
        switchMode('reset', message)
        return
      }

      if (mode === 'reset') {
        const email = String(form.get(FIELD_NAMES.email) ?? '').trim()
        const token = String(form.get(FIELD_NAMES.token) ?? '').trim()
        const newPassword = String(form.get(FIELD_NAMES.newPassword) ?? '')
        await auth.resetPassword(email, token, newPassword)
        setPrefilledToken('')
        toast.success(COPY.passwordResetSuccess)
        switchMode('login', COPY.passwordResetSuccess)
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
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Boxes className="size-5" />
          </div>
          <div>
            <p className="font-bold text-sm leading-tight">{COPY.brand}</p>
            <p className="text-muted-foreground text-xs">{DASHBOARD_COPY.suiteSubtitle}</p>
          </div>
        </div>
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
              {(mode === 'login' || mode === 'signup') && (
                <label>
                  {COPY.username}
                  <Input
                    required
                    name={FIELD_NAMES.username}
                    autoComplete="username"
                    aria-invalid={Boolean(fieldErrors[FIELD_NAMES.username])}
                    onChange={() => clearFieldError(FIELD_NAMES.username)}
                  />
                  {fieldErrors[FIELD_NAMES.username] && (
                    <span className="font-normal text-destructive text-xs">
                      {fieldErrors[FIELD_NAMES.username]}
                    </span>
                  )}
                </label>
              )}

              {(mode === 'signup' || mode === 'forgot' || mode === 'reset') && (
                <label>
                  {COPY.email}
                  <Input
                    required
                    type="email"
                    name={FIELD_NAMES.email}
                    defaultValue={mode === 'reset' ? resetEmail : undefined}
                    autoComplete="email"
                    aria-invalid={Boolean(fieldErrors[FIELD_NAMES.email])}
                    onChange={() => clearFieldError(FIELD_NAMES.email)}
                  />
                  {fieldErrors[FIELD_NAMES.email] && (
                    <span className="font-normal text-destructive text-xs">
                      {fieldErrors[FIELD_NAMES.email]}
                    </span>
                  )}
                </label>
              )}

              {mode === 'reset' && (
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
                  {fieldErrors[FIELD_NAMES.token] && (
                    <span className="font-normal text-destructive text-xs">
                      {fieldErrors[FIELD_NAMES.token]}
                    </span>
                  )}
                </label>
              )}

              {(mode === 'login' || mode === 'signup') && (
                <label>
                  {COPY.password}
                  <Input
                    required
                    type="password"
                    name={FIELD_NAMES.password}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    aria-invalid={Boolean(fieldErrors[FIELD_NAMES.password])}
                    onChange={() => clearFieldError(FIELD_NAMES.password)}
                  />
                  {fieldErrors[FIELD_NAMES.password] && (
                    <span className="font-normal text-destructive text-xs">
                      {fieldErrors[FIELD_NAMES.password]}
                    </span>
                  )}
                </label>
              )}

              {mode === 'reset' && (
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
                  {fieldErrors[FIELD_NAMES.newPassword] && (
                    <span className="font-normal text-destructive text-xs">
                      {fieldErrors[FIELD_NAMES.newPassword]}
                    </span>
                  )}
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
                {mode === 'login' && (
                  <>
                    <Button variant="ghost" type="button" onClick={() => switchMode('signup')}>
                      {COPY.signUpLink}
                    </Button>
                    <Button variant="ghost" type="button" onClick={() => switchMode('forgot')}>
                      {COPY.forgotPasswordLink}
                    </Button>
                  </>
                )}

                {mode !== 'login' && (
                  <Button variant="ghost" type="button" onClick={() => switchMode('login')}>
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
