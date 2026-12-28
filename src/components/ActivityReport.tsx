import { useState } from 'react'
import { ReportScope } from './ReportScope'
import { OperationForm } from './OperationForm'
import type { Operation } from '../services/operations'
import type { Session } from '../services/session'
import { REPORTING } from '../constants/reporting'
import { scopedPath } from '../helpers/reporting'
export function ActivityReport({ operation, session }: { operation: Operation; session: Session }) {
  const [warehouse, setWarehouse] = useState('')
  const [days, setDays] = useState<number>(REPORTING.defaultDays)
  const path = scopedPath(operation.path, warehouse, days)
  return (
    <div className="grid gap-4">
      <ReportScope warehouse={warehouse} days={days} onWarehouse={setWarehouse} onDays={setDays} />
      <OperationForm key={path} operation={{ ...operation, path }} session={session} />
    </div>
  )
}
