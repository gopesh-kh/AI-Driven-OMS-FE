import { useEffect, useState, type FormEvent } from 'react'
import { auth, type Session } from '../services/session'
import { authorize, inventoryApi, store } from '../services/api'
import { toast } from '../services/toast'
import { COPY, FIELD_NAMES } from '../constants/copy'
import { Workspace } from './Workspace'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import { Button } from './ui/button'

type AuthMode = 'login' | 'signup' | 'forgot' | 'reset'

export function Identity() {
  const [session, setSession] = useState<Session | null>(null)
  const [busy, setBusy] = useState(true)
  const [mode, setMode] = useState<AuthMode>('login')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [resetEmail, setResetEmail] = useState('')
  const [prefilledToken, setPrefilledToken] = useState('')

  function applySession(value: Session | null) {
    authorize(value?.accessToken ?? '')
    store.dispatch(inventoryApi.util.resetApiState())
    setSession(value)
  }

  function switchMode(nextMode: AuthMode, nextNotice = '') {
    setMode(nextMode)
    setError('')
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
    setBusy(true)
    setError('')
    setNotice('')

    try {
      if (mode === 'signup') {
        const username = String(form.get(FIELD_NAMES.username) ?? '')
        const email = String(form.get(FIELD_NAMES.email) ?? '')
        const password = String(form.get(FIELD_NAMES.password) ?? '')
        await auth.register(username, email, password)
        toast.success(COPY.signUpSuccess)
        switchMode('login', COPY.signUpSuccess)
        return
      }

      if (mode === 'forgot') {
        const email = String(form.get(FIELD_NAMES.email) ?? '')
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
        const email = String(form.get(FIELD_NAMES.email) ?? '')
        const token = String(form.get(FIELD_NAMES.token) ?? '')
        const newPassword = String(form.get(FIELD_NAMES.newPassword) ?? '')
        await auth.resetPassword(email, token, newPassword)
        setPrefilledToken('')
        toast.success(COPY.passwordResetSuccess)
        switchMode('login', COPY.passwordResetSuccess)
        return
      }

      const username = String(form.get(FIELD_NAMES.username) ?? '')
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
      <>
        <div className="my-6 flex items-center justify-between">
          <h2 className="font-semibold text-xl">{session.role}</h2>
          <Button
            variant="outline"
            onClick={() =>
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
          >
            {COPY.logout}
          </Button>
        </div>
        {error && (
          <p role="alert" className="mb-4 text-destructive text-sm">
            {error}
          </p>
        )}
        <Workspace session={session} />
      </>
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
    <Card className="mx-auto my-12 max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl">{titleByMode[mode]}</CardTitle>
        <CardDescription>{descriptionByMode[mode]}</CardDescription>
      </CardHeader>
      <CardContent>
        <form key={mode} onSubmit={handleSubmit} className="grid gap-5">
          {(mode === 'login' || mode === 'signup') && (
            <label>
              {COPY.username}
              <Input required name={FIELD_NAMES.username} autoComplete="username" />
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
              />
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
              />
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
              />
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
              />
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
  )
}
