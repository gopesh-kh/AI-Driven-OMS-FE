import { useLanguage } from '../hooks/useLanguage'
import { useState } from 'react'
import { OperationForm } from './OperationForm'
import { DASHBOARD_COPY as labels } from '../constants/dashboard'
import { Input } from './ui/input'
import { Button } from './ui/button'
import type { Session } from '../services/session'
import type { Operation } from '../services/operations'
import { VALIDATION_RULES } from '../constants/validation'
import { toast } from '../services/toast'
export function AuditHistory({ session, operation }: { session: Session; operation: Operation }) {
  const { t } = useLanguage()
  const [path, setPath] = useState(operation.path)
  const [invalid, setInvalid] = useState(false)
  return (
    <div className="grid gap-4">
      <form
        noValidate
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          const query = new URLSearchParams()
          for (const [name, value] of new FormData(event.currentTarget)) {
            if (String(value).trim()) {
              query.set(name, String(value).trim())
            }
          }
          if (
            query.has('recordId') &&
            !VALIDATION_RULES.guidPattern.test(query.get('recordId') ?? '')
          ) {
            setInvalid(true)
            toast.warning(t(labels.invalidRecord))
            return
          }
          setPath(operation.path + '?' + query.toString())
        }}
      >
        <label>
          {t(labels.auditEntity)}
          <Input name="entity" />
        </label>
        <label>
          {t(labels.auditAction)}
          <Input name="action" />
        </label>
        <label>
          {t(labels.record)}
          <Input name="recordId" aria-invalid={invalid} onChange={() => setInvalid(false)} />
          {invalid && <span role="alert">{t(labels.invalidRecord)}</span>}
        </label>
        <Button>{t(labels.filter)}</Button>
      </form>
      <OperationForm key={path} operation={{ ...operation, path }} session={session} />
    </div>
  )
}
