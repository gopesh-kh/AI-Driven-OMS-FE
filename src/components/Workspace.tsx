import { useEffect, useState, type FormEvent } from 'react'
import { NavLink, Route, Routes, useParams } from 'react-router-dom'
import { type Session } from '../services/session'
import { inventoryApi } from '../services/api'
import { toast } from '../services/toast'
import { actions, type Operation } from '../services/operations'
import { COPY, FIELD_NAMES, FIELD_TYPES, formatLabel } from '../constants/copy'
import { HTTP_METHODS } from '../constants/api'
import { ROLES, type AccessRole } from '../constants/roles'
import { buildTaskPath, ROUTES } from '../constants/routes'
import { VALIDATION_MESSAGES } from '../constants/validation'
import { validateOperationFields, type FieldErrors } from '../helpers/validation'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'

const buildSlug = (operation: Operation) => operation.title.toLowerCase().replaceAll(' ', '-')

function parseFieldValue(rawValue: FormDataEntryValue | null, type: string) {
  if (!rawValue) {
    return null
  }

  if (type === FIELD_TYPES.number) {
    return Number(rawValue)
  }

  if (type === FIELD_TYPES.boolean) {
    return rawValue === COPY.booleanTrue
  }

  return typeof rawValue === 'string' ? rawValue.trim() : rawValue
}

export function Workspace({ session }: { session: Session }) {
  const available = actions.filter(
    (action) =>
      session.role === ROLES.administrator || action.roles.includes(session.role as AccessRole),
  )

  return (
    <div className="grid items-start gap-6 md:grid-cols-[14rem_1fr]">
      <nav className="flex gap-1 overflow-auto md:flex-col">
        {available.map((action) => (
          <NavLink
            key={action.title}
            to={buildTaskPath(buildSlug(action))}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-lg px-3 py-2 text-sm ${
                isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
              }`
            }
          >
            {action.title}
          </NavLink>
        ))}
      </nav>
      <Routes>
        <Route path={ROUTES.task} element={<Task available={available} />} />
        <Route
          path={ROUTES.wildcard}
          element={
            <Card>
              <CardContent>{COPY.summary}</CardContent>
            </Card>
          }
        />
      </Routes>
    </div>
  )
}

function Task({ available }: { available: Operation[] }) {
  const { taskId } = useParams()
  const operation = available.find((action) => buildSlug(action) === taskId)
  return operation ? <OperationForm key={taskId} operation={operation} /> : <p>{COPY.summary}</p>
}

function OperationForm({ operation }: { operation: Operation }) {
  const { data: sites = [] } = inventoryApi.useSitesQuery()
  const [execute, { data, error, isLoading, isSuccess }] = inventoryApi.useExecuteMutation()
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})

  useEffect(() => {
    if (error) {
      const message =
        'data' in error && typeof error.data === 'object' && error.data && 'title' in error.data
          ? String(error.data.title)
          : COPY.failed
      toast.error(message)
    }
  }, [error])

  useEffect(() => {
    if (isSuccess) {
      toast.success(COPY.save)
    }
  }, [isSuccess])

  function clearFieldError(key: string) {
    setFieldErrors((previous) => {
      if (!previous[key]) {
        return previous
      }
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  function handleRun(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const validationErrors = validateOperationFields(operation.fields, form)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      toast.warning(Object.values(validationErrors)[0])
      return
    }

    setFieldErrors({})
    if (operation.method === HTTP_METHODS.delete && !confirm(COPY.archive)) {
      return
    }

    const fields = Object.fromEntries(
      Object.entries(operation.fields).map(([key, type]) => [
        key,
        parseFieldValue(form.get(key), type),
      ]),
    )
    const { [FIELD_NAMES.id]: recordId, ...body } = fields
    const isBodyless =
      operation.method === HTTP_METHODS.get || operation.method === HTTP_METHODS.delete
    void execute({
      path: operation.path.replace(':id', encodeURIComponent(String(recordId ?? ''))),
      method: operation.method,
      body: isBodyless ? undefined : body,
    })
  }

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{operation.title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-5">
        <form noValidate onSubmit={handleRun} className="grid gap-4 sm:grid-cols-2">
          {Object.entries(operation.fields).map(([key, type]) => {
            const choices =
              type === FIELD_TYPES.site
                ? sites.map((site) => [site.id, `${site.kind} · ${site.name}`])
                : type === FIELD_TYPES.boolean
                  ? [
                      [COPY.booleanTrue, COPY.booleanTrue],
                      [COPY.booleanFalse, COPY.booleanFalse],
                    ]
                  : type.includes('|')
                    ? type.split('|').map((option) => [option, option])
                    : null

            return (
              <label key={key}>
                {formatLabel(key)}
                {choices ? (
                  <select
                    name={key}
                    aria-invalid={Boolean(fieldErrors[key])}
                    onChange={() => clearFieldError(key)}
                  >
                    <option value="">{COPY.none}</option>
                    {choices.map(([value, text]) => (
                      <option key={value} value={value}>
                        {text}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    name={key}
                    type={type === FIELD_TYPES.number ? 'number' : 'text'}
                    step="any"
                    aria-invalid={Boolean(fieldErrors[key])}
                    onChange={() => clearFieldError(key)}
                  />
                )}
                {fieldErrors[key] && (
                  <span className="font-normal text-destructive text-xs">{fieldErrors[key]}</span>
                )}
              </label>
            )
          })}
          <Button className="self-end" disabled={isLoading}>
            {isLoading ? COPY.loading : operation.title}
          </Button>
        </form>

        {Object.keys(fieldErrors).length > 0 && (
          <p role="alert" className="text-destructive text-sm">
            {VALIDATION_MESSAGES.fixHighlightedFields}
          </p>
        )}

        {error && (
          <p role="alert" className="text-destructive">
            {'data' in error &&
            typeof error.data === 'object' &&
            error.data &&
            'title' in error.data
              ? String(error.data.title)
              : COPY.failed}
          </p>
        )}

        {isSuccess && (
          <section className="grid gap-3">
            {data == null
              ? COPY.save
              : Array.isArray(data) && data.length === 0
                ? COPY.empty
                : (Array.isArray(data) ? data : [data]).map((row, index) => (
                    <dl
                      key={row.id ?? index}
                      className="grid gap-2 rounded-lg bg-muted p-4 text-sm"
                    >
                      {Object.entries(row).map(([name, value]) => (
                        <div className="grid gap-1 sm:grid-cols-[10rem_1fr]" key={name}>
                          <dt className="text-muted-foreground">{formatLabel(name)}</dt>
                          <dd className="break-all">
                            {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ))}
          </section>
        )}
      </CardContent>
    </Card>
  )
}
