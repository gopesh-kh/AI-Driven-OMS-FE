import { lazy, Suspense, useCallback, useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { type Session } from '../services/session'
import { inventoryApi } from '../services/api'
import {
  extractRtkErrorMessage,
  useForgotPasswordMutation,
  useLoginMutation,
  useLogoutMutation,
  useRefreshMutation,
  useRegisterMutation,
  useResetPasswordMutation,
} from '../services/authApi'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { clearAuth, selectSession, setSession } from '../redux/slices/authSlice'
import { toast } from '../services/toast'
import { useLanguage } from '../hooks/useLanguage'
import { LanguageSwitch } from './LanguageSwitch'
import { COPY, FIELD_NAMES } from '../constants/copy'
import { AUTH_ROUTE_PATHS, ROUTES } from '../constants/routes'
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
const Workspace = lazy(async () => ({ default: (await import('./Workspace')).Workspace }))
import { BrandLogo } from './BrandLogo'
import { ThemeSwitch } from './ThemeSwitch'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { FieldError } from './ui/field-error'
import { RequiredMark } from './ui/required-mark'
import { Input } from './ui/input'
import { Button } from './ui/button'

function collectErrors(mode: AuthMode, form: FormData): FieldErrors {
  const errors: FieldErrors = {}
  const set = (field: string, message: string | null) => {
    if (message) {
      errors[field] = message
    }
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

function getAuthPath(mode: AuthMode): string {
  if (mode === AUTH_MODES.signup) {
    return ROUTES.signup
  }
  if (mode === AUTH_MODES.forgot) {
    return ROUTES.forgotPassword
  }
  if (mode === AUTH_MODES.reset) {
    return ROUTES.resetPassword
  }
  return ROUTES.login
}

export function Identity() {
  const { t } = useLanguage()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const session = useAppSelector(selectSession)
  const [loginMutation] = useLoginMutation()
  const [registerMutation] = useRegisterMutation()
  const [forgotPasswordMutation] = useForgotPasswordMutation()
  const [resetPasswordMutation] = useResetPasswordMutation()
  const [refreshMutation] = useRefreshMutation()
  const [logoutMutation] = useLogoutMutation()
  const [busy, setBusy] = useState(true)
  const [mode, setMode] = useState<AuthMode>(AUTH_MODES.login)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [notice, setNotice] = useState('')
  const [resetEmail, setResetEmail] = useState('')

  const applySession = useCallback(
    (value: Session | null) => {
      if (value?.accessToken) {
        dispatch(setSession(value))
      } else {
        dispatch(clearAuth())
      }
      dispatch(inventoryApi.util.resetApiState())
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
    refreshMutation()
      .unwrap()
      .then(applySession)
      .catch(() => applySession(null))
      .finally(() => setBusy(false))
  }, [applySession, refreshMutation])

  useEffect(() => {
    if (busy) {
      return
    }
    if (!session) {
      const target = getAuthPath(mode)
      if (location.pathname !== target) {
        navigate(target, { replace: true })
      }
    } else if (AUTH_ROUTE_PATHS.has(location.pathname)) {
      navigate(ROUTES.home, { replace: true })
    }
  }, [busy, location.pathname, mode, navigate, session])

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
        await registerMutation({ username, email, password }).unwrap()
        toast.success(COPY.signUpSuccess)
        switchMode(AUTH_MODES.login, COPY.signUpSuccess)
        return
      }

      if (mode === AUTH_MODES.forgot) {
        const email = String(form.get(FIELD_NAMES.email) ?? '').trim()
        await forgotPasswordMutation({ email }).unwrap()
        setResetEmail(email)
        toast.info(COPY.forgotPasswordSent)
        switchMode(AUTH_MODES.reset, COPY.forgotPasswordSent)
        return
      }

      if (mode === AUTH_MODES.reset) {
        const email = String(form.get(FIELD_NAMES.email) ?? '').trim()
        const token = String(form.get(FIELD_NAMES.token) ?? '').trim()
        const newPassword = String(form.get(FIELD_NAMES.newPassword) ?? '')
        await resetPasswordMutation({ email, token, newPassword }).unwrap()
        toast.success(COPY.passwordResetSuccess)
        switchMode(AUTH_MODES.login, COPY.passwordResetSuccess)
        return
      }

      const username = String(form.get(FIELD_NAMES.username) ?? '').trim()
      const password = String(form.get(FIELD_NAMES.password) ?? '')
      applySession(await loginMutation({ username, password }).unwrap())
      toast.success(COPY.login)
    } catch (caught) {
      const message = extractRtkErrorMessage(caught, COPY.failed)
      setError(message)
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  if (session) {
    return (
      <Suspense fallback={<p role="status">{t(COPY.loading)}</p>}>
        <Workspace
          session={session}
          onLogout={() =>
            logoutMutation()
              .unwrap()
              .then(() => {
                applySession(null)
                toast.info(COPY.logout)
              })
              .catch((caught) => {
                const message = extractRtkErrorMessage(caught, COPY.failed)
                setError(message)
                toast.error(message)
              })
          }
        />
      </Suspense>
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
        <div className="flex flex-wrap items-center gap-2">
          <LanguageSwitch />
          <ThemeSwitch />
        </div>
      </header>
      <div className="px-4 py-10">
        <Card className="mx-auto max-w-md shadow-xs">
          <CardHeader>
            <CardTitle className="text-2xl">{t(titleByMode[mode])}</CardTitle>
            <CardDescription>{t(descriptionByMode[mode])}</CardDescription>
          </CardHeader>
          <CardContent>
            <form key={mode} noValidate onSubmit={handleSubmit} className="grid gap-5">
              {(mode === AUTH_MODES.login || mode === AUTH_MODES.signup) && (
                <label>
                  <span>
                    {t(COPY.username)}
                    <RequiredMark />
                  </span>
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
                  <span>
                    {t(COPY.email)}
                    <RequiredMark />
                  </span>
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
                  <span>
                    {t(COPY.resetToken)}
                    <RequiredMark />
                  </span>
                  <Input
                    required
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="1234"
                    name={FIELD_NAMES.token}
                    autoComplete="off"
                    aria-invalid={Boolean(fieldErrors[FIELD_NAMES.token])}
                    onChange={() => clearFieldError(FIELD_NAMES.token)}
                  />
                  <FieldError message={fieldErrors[FIELD_NAMES.token]} />
                </label>
              )}

              {(mode === AUTH_MODES.login || mode === AUTH_MODES.signup) && (
                <label>
                  <span>
                    {t(COPY.password)}
                    <RequiredMark />
                  </span>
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
                  <span>
                    {t(COPY.newPassword)}
                    <RequiredMark />
                  </span>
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
                  {t(notice)}
                </p>
              )}

              {error && (
                <p role="alert" className="text-destructive text-sm">
                  {t(error)}
                </p>
              )}

              <Button disabled={busy}>{t(busy ? COPY.loading : titleByMode[mode])}</Button>

              <div className="grid gap-2">
                {mode === AUTH_MODES.login && (
                  <>
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={() => switchMode(AUTH_MODES.signup)}
                    >
                      {t(COPY.signUpLink)}
                    </Button>
                    <Button
                      variant="ghost"
                      type="button"
                      onClick={() => switchMode(AUTH_MODES.forgot)}
                    >
                      {t(COPY.forgotPasswordLink)}
                    </Button>
                  </>
                )}

                {mode !== AUTH_MODES.login && (
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => switchMode(AUTH_MODES.login)}
                  >
                    {t(COPY.backToLogin)}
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
