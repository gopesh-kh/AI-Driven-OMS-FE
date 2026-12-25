import { useEffect, useState, type FormEvent } from 'react'

import { Sparkles } from 'lucide-react'
import { type Session } from '../services/session'
import { inventoryApi } from '../services/api'

import { toast } from '../services/toast'
import { type Operation } from '../services/operations'
import { StockPreview } from './StockPreview'
import { COPY, FIELD_NAMES, FIELD_TYPES, formatLabel, OPERATION_TITLES } from '../constants/copy'
import { A11Y_COPY, PAGE_DESCRIPTIONS } from '../constants/accessibility'

import { HTTP_METHODS } from '../constants/api'
import { ROLES } from '../constants/roles'

import { DISPLAY_TOKENS, formatOrderCode, RECORD_STATUS } from '../constants/status'
import { TABLE_COPY } from '../constants/table'
import { VALIDATION_MESSAGES } from '../constants/validation'
import {
  CURRENCY_COLUMNS,
  FRIENDLY_FIELD_LABELS,
  getColumnLabel,
  HIDDEN_AUDIT_COLUMNS,
  HIDDEN_AUDIT_HISTORY_COLUMNS,
  SITE_LOOKUP_COLUMNS,
} from '../constants/workspace'
import { formatCurrency, formatDateTime } from '../helpers/formatters'
import { validateOperationFields, type FieldErrors } from '../helpers/validation'

import { RefreshButton } from './RefreshButton'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { DataTable, type DataTableColumnDef } from './ui/data-table'
import { EmptyState } from './ui/empty-state'
import { FieldError } from './ui/field-error'
import { getStatusVariant, StatusBadge } from './ui/status-badge'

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

const isVisibleColumn = (column: string, operationTitle?: string) => {
  if (HIDDEN_AUDIT_COLUMNS.has(column)) {
    return false
  }
  if (
    operationTitle === OPERATION_TITLES.auditHistory &&
    HIDDEN_AUDIT_HISTORY_COLUMNS.has(column)
  ) {
    return false
  }
  return true
}

function getFriendlyFieldLabel(operationTitle: string, key: string): string {
  if (key === FIELD_NAMES.parentId) return FRIENDLY_FIELD_LABELS.parentId
  if (key === FIELD_NAMES.productId) return FRIENDLY_FIELD_LABELS.productId
  if (key === FIELD_NAMES.supplierId) return FRIENDLY_FIELD_LABELS.supplierId
  if (key === FIELD_NAMES.siteId) return FRIENDLY_FIELD_LABELS.siteId
  if (key === FIELD_NAMES.warehouseId) return FRIENDLY_FIELD_LABELS.warehouseId
  if (key === FIELD_NAMES.sourceSiteId) return FRIENDLY_FIELD_LABELS.sourceSiteId
  if (key === FIELD_NAMES.destinationSiteId) return FRIENDLY_FIELD_LABELS.destinationSiteId
  if (key === FIELD_NAMES.reference || key === FIELD_NAMES.referenceId) {
    return FRIENDLY_FIELD_LABELS.reference
  }
  if (key === FIELD_NAMES.id) {
    if (operationTitle === OPERATION_TITLES.archiveSite) return FRIENDLY_FIELD_LABELS.archiveSiteId
    if (operationTitle === OPERATION_TITLES.changeAccess) {
      return FRIENDLY_FIELD_LABELS.changeAccessId
    }
    if (operationTitle === OPERATION_TITLES.editProduct) return FRIENDLY_FIELD_LABELS.editProductId
    if (
      operationTitle === OPERATION_TITLES.editSupplier ||
      operationTitle === OPERATION_TITLES.addSupplierPrice
    ) {
      return FRIENDLY_FIELD_LABELS.supplierTargetId
    }
    if (operationTitle === OPERATION_TITLES.decideApproval) {
      return FRIENDLY_FIELD_LABELS.decideApprovalId
    }
    if (
      operationTitle === OPERATION_TITLES.submitPurchaseOrder ||
      operationTitle === OPERATION_TITLES.approvePurchaseOrder ||
      operationTitle === OPERATION_TITLES.sendPurchaseOrder ||
      operationTitle === OPERATION_TITLES.receivePurchaseOrder ||
      operationTitle === OPERATION_TITLES.returnPurchaseOrder
    ) {
      return FRIENDLY_FIELD_LABELS.purchaseOrderId
    }
  }
  return formatLabel(key)
}

import { downloadReport, reportCsv } from '../helpers/reporting'
import { REPORTING } from '../constants/reporting'
import { ValuationDownload } from './ValuationDownload'
export function OperationForm({ operation, session }: { operation: Operation; session: Session }) {
  const { data: sites = [] } = inventoryApi.useSitesQuery()
  const { data: catalog = [] } = inventoryApi.useCatalogQuery()
  const { data: suppliers = [] } = inventoryApi.useSuppliersQuery()
  const { data: purchaseOrders = [] } = inventoryApi.usePurchaseOrdersQuery()
  const { data: approvals = [] } = inventoryApi.useApprovalsQuery()
  const { data: users = [] } = inventoryApi.useUsersQuery(undefined, {
    skip: session.role !== ROLES.administrator,
  })
  const [execute, { data, error, isLoading, isSuccess }] = inventoryApi.useExecuteMutation()
  const [selection, setSelection] = useState<FormData>()
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [generatedRefs, setGeneratedRefs] = useState<Record<string, string>>({})

  const isAutoFetchQuery =
    operation.method === HTTP_METHODS.get && Object.keys(operation.fields).length === 0

  const siteLabelById = new Map(sites.map((site) => [site.id, site.name]))
  const productLabelById = new Map(
    catalog.map((product) => [product.id, `${product.name} (${product.sku})`]),
  )
  const supplierLabelById = new Map(suppliers.map((supplier) => [supplier.id, supplier.name]))

  useEffect(() => {
    if (isAutoFetchQuery) {
      void execute({ path: operation.path, method: operation.method })
    }
  }, [execute, isAutoFetchQuery, operation.method, operation.path])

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
    if (isSuccess && !isAutoFetchQuery) {
      toast.success(COPY.save)
    }
  }, [isAutoFetchQuery, isSuccess])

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

  function getChoices(key: string, type: string): Array<[string, string]> | null {
    if (type === FIELD_TYPES.site) {
      return sites.map((site) => [site.id, `${site.kind} · ${site.name}`])
    }
    if (key === FIELD_NAMES.productId && catalog.length > 0) {
      return catalog.map((product) => [product.id, `${product.name} (${product.sku})`])
    }
    if (key === FIELD_NAMES.supplierId && suppliers.length > 0) {
      return suppliers.map((supplier) => [supplier.id, supplier.name])
    }
    if (key === FIELD_NAMES.id) {
      if (operation.title === OPERATION_TITLES.changeAccess && users.length > 0) {
        return users.map((user) => [user.id, `${user.userName} (${user.email} · ${user.role})`])
      }
      if (operation.title === OPERATION_TITLES.editProduct && catalog.length > 0) {
        return catalog.map((product) => [product.id, `${product.name} (${product.sku})`])
      }
      if (
        (operation.title === OPERATION_TITLES.editSupplier ||
          operation.title === OPERATION_TITLES.addSupplierPrice) &&
        suppliers.length > 0
      ) {
        return suppliers.map((supplier) => [supplier.id, supplier.name])
      }
      if (operation.title === OPERATION_TITLES.decideApproval && approvals.length > 0) {
        return approvals
          .filter((item) => item.status === RECORD_STATUS.pending)
          .map((item) => [
            item.id,
            `${formatLabel(item.ruleKind)} ${DISPLAY_TOKENS.versionPrefix}${item.ruleVersion} · ${item.value} vs ${item.threshold}`,
          ])
      }
      if (
        (operation.title === OPERATION_TITLES.submitPurchaseOrder ||
          operation.title === OPERATION_TITLES.approvePurchaseOrder ||
          operation.title === OPERATION_TITLES.sendPurchaseOrder ||
          operation.title === OPERATION_TITLES.receivePurchaseOrder ||
          operation.title === OPERATION_TITLES.returnPurchaseOrder) &&
        purchaseOrders.length > 0
      ) {
        return purchaseOrders.map((order) => [
          order.id,
          `${formatOrderCode(order.id)} · ${productLabelById.get(order.productId) ?? DISPLAY_TOKENS.itemFallback} · ${order.receivedQuantity}/${order.orderedQuantity} · ${order.status}`,
        ])
      }
    }
    if (type === FIELD_TYPES.boolean) {
      return [
        [COPY.booleanTrue, A11Y_COPY.yesLabel],
        [COPY.booleanFalse, A11Y_COPY.noLabel],
      ]
    }
    if (type.includes('|')) {
      return type.split('|').map((option) => [option, option])
    }
    return null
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

  function resolveDisplayText(column: string, value: unknown): string {
    if (value === null || value === undefined) {
      return ''
    }
    if (typeof value === 'boolean') {
      return value ? A11Y_COPY.yesLabel : A11Y_COPY.noLabel
    }
    if (typeof value === 'string') {
      if (SITE_LOOKUP_COLUMNS.has(column)) {
        return siteLabelById.get(value) ?? value
      }
      if (column === FIELD_NAMES.productId) {
        return productLabelById.get(value) ?? value
      }
      if (column === FIELD_NAMES.supplierId) {
        return supplierLabelById.get(value) ?? value
      }
      return value
    }
    if (typeof value === 'object') {
      return JSON.stringify(value)
    }
    return String(value)
  }

  function renderCellValue(column: string, value: unknown) {
    if (value === null || value === undefined) {
      return <span className="text-muted-foreground">{DISPLAY_TOKENS.emptyPlaceholder}</span>
    }

    if (typeof value === 'boolean') {
      return (
        <StatusBadge variant={value ? 'success' : 'muted'}>
          {value ? A11Y_COPY.yesLabel : A11Y_COPY.noLabel}
        </StatusBadge>
      )
    }

    if (typeof value === 'string') {
      if (column === 'status') {
        return <StatusBadge variant={getStatusVariant(value)}>{value}</StatusBadge>
      }

      if (SITE_LOOKUP_COLUMNS.has(column)) {
        const name = siteLabelById.get(value)
        if (name) {
          return (
            <span title={value} className="font-medium">
              {name}
            </span>
          )
        }
      }

      if (column === FIELD_NAMES.productId) {
        const name = productLabelById.get(value)
        if (name) {
          return (
            <span title={value} className="font-medium">
              {name}
            </span>
          )
        }
      }

      if (column === FIELD_NAMES.supplierId) {
        const name = supplierLabelById.get(value)
        if (name) {
          return (
            <span title={value} className="font-medium">
              {name}
            </span>
          )
        }
      }

      if (column.endsWith('At') && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
        return <span className="text-muted-foreground">{formatDateTime(value)}</span>
      }
    }

    if (typeof value === 'number' && CURRENCY_COLUMNS.has(column)) {
      return <span className="font-medium tabular-nums">{formatCurrency(value)}</span>
    }

    if (typeof value === 'object') {
      return JSON.stringify(value)
    }

    return String(value)
  }

  return (
    <Card className="min-w-0">
      <CardHeader className="flex flex-wrap items-start justify-between gap-4 border-b">
        <div className="space-y-1">
          <CardTitle>{operation.title}</CardTitle>
          <CardDescription>
            {PAGE_DESCRIPTIONS[operation.title] ?? A11Y_COPY.noDescription}
          </CardDescription>
        </div>
        {(operation.title === OPERATION_TITLES.activityReport ||
          operation.title === OPERATION_TITLES.supplierReport) &&
          Array.isArray(data) &&
          data.length > 0 && (
            <Button
              onClick={() => downloadReport(reportCsv(data), REPORTING.csvFile, REPORTING.mime)}
            >
              {REPORTING.csv}
            </Button>
          )}
        {operation.title === OPERATION_TITLES.valuationReport && <ValuationDownload data={data} />}
        {isAutoFetchQuery && (
          <RefreshButton
            loading={isLoading}
            onClick={() => void execute({ path: operation.path, method: operation.method })}
          />
        )}
      </CardHeader>
      <CardContent className="grid gap-5 pt-5">
        {!isAutoFetchQuery && (
          <form
            noValidate
            onChange={(event) => setSelection(new FormData(event.currentTarget))}
            onSubmit={handleRun}
            className="grid gap-4 sm:grid-cols-2"
          >
            {(operation.title === OPERATION_TITLES.newTransfer ||
              operation.title === OPERATION_TITLES.adjustment ||
              operation.title === OPERATION_TITLES.newCount ||
              operation.title === OPERATION_TITLES.newOrder) && (
              <StockPreview selection={selection} />
            )}
            {Object.entries(operation.fields).map(([key, type]) => {
              const isReferenceField =
                key === FIELD_NAMES.reference || key === FIELD_NAMES.referenceId
              const choices = getChoices(key, type)

              return (
                <label key={key}>
                  <span>{getFriendlyFieldLabel(operation.title, key)}</span>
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
                  ) : isReferenceField ? (
                    <div className="flex gap-2">
                      <Input
                        name={key}
                        type="text"
                        value={generatedRefs[key] ?? ''}
                        aria-invalid={Boolean(fieldErrors[key])}
                        onChange={(event) => {
                          setGeneratedRefs((prev) => ({ ...prev, [key]: event.target.value }))
                          clearFieldError(key)
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={() => {
                          setGeneratedRefs((prev) => ({ ...prev, [key]: crypto.randomUUID() }))
                          clearFieldError(key)
                        }}
                      >
                        <Sparkles className="size-3.5" aria-hidden="true" />
                        <span>{A11Y_COPY.generateReference}</span>
                      </Button>
                    </div>
                  ) : (
                    <Input
                      name={key}
                      type={type === FIELD_TYPES.number ? 'number' : 'text'}
                      step="any"
                      aria-invalid={Boolean(fieldErrors[key])}
                      onChange={() => clearFieldError(key)}
                    />
                  )}
                  <FieldError message={fieldErrors[key]} />
                </label>
              )
            })}
            <Button className="self-end sm:w-fit" disabled={isLoading}>
              {isLoading ? COPY.loading : operation.title}
            </Button>
          </form>
        )}

        {Object.keys(fieldErrors).length > 0 && (
          <p role="alert" className="text-destructive text-sm">
            {VALIDATION_MESSAGES.fixHighlightedFields}
          </p>
        )}

        {isLoading && isAutoFetchQuery && (
          <p role="status" aria-live="polite" className="text-muted-foreground text-sm">
            {COPY.loading}
          </p>
        )}

        {error && (
          <p role="alert" className="text-destructive text-sm">
            {'data' in error &&
            typeof error.data === 'object' &&
            error.data &&
            'title' in error.data
              ? String(error.data.title)
              : COPY.failed}
          </p>
        )}

        {isSuccess && (
          <section aria-live="polite">
            {data == null ? (
              <p className="rounded-lg border p-4 text-sm">{COPY.save}</p>
            ) : Array.isArray(data) && data.length === 0 ? (
              <EmptyState message={COPY.empty} bordered />
            ) : Array.isArray(data) ? (
              <DataTable
                data={data as Record<string, unknown>[]}
                searchPlaceholder={TABLE_COPY.searchPrefix(operation.title)}
                emptyMessage={COPY.empty}
                columns={Object.keys((data[0] as Record<string, unknown>) ?? {})
                  .filter((col) => isVisibleColumn(col, operation.title))
                  .map((col): DataTableColumnDef<Record<string, unknown>> => ({
                    id: col,
                    accessorFn: (row) => resolveDisplayText(col, row[col]),
                    header: getColumnLabel(col, formatLabel),
                    cell: ({ row }) => renderCellValue(col, row.original[col]),
                  }))}
              />
            ) : (
              <dl className="grid gap-2 rounded-lg border bg-muted/40 p-4 text-sm">
                {Object.entries(data)
                  .filter(([name]) => isVisibleColumn(name, operation.title))
                  .map(([name, value]) => (
                    <div className="grid gap-1 sm:grid-cols-[10rem_1fr]" key={name}>
                      <dt className="text-muted-foreground">{getColumnLabel(name, formatLabel)}</dt>
                      <dd className="break-all">{renderCellValue(name, value)}</dd>
                    </div>
                  ))}
              </dl>
            )}
          </section>
        )}
      </CardContent>
    </Card>
  )
}
