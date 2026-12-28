import { useInventoryLookups } from '../hooks/useInventoryLookups'
import { useOperationPage } from '../hooks/useOperationPage'
import { ServerPageControls } from './ServerPageControls'
import { extractRtkErrorMessage } from '../services/apiError'
import {
  COUNT_ACTIONS,
  getFriendlyFieldLabel,
  isVisibleColumn,
  parseFieldValue,
  PURCHASE_ORDER_ACTIONS,
  SALES_ORDER_ACTIONS,
  TRANSFER_ACTIONS,
} from '../helpers/operationFields'
import { useLanguage } from '../hooks/useLanguage'
import { useEffect, useState, type FormEvent } from 'react'

import { type Session } from '../services/session'
import { inventoryApi } from '../services/api'

import { toast } from '../services/toast'
import { type Operation } from '../services/operations'
import { StockPreview } from './StockPreview'
import { COPY, FIELD_NAMES, FIELD_TYPES, formatLabel, OPERATION_TITLES } from '../constants/copy'
import { A11Y_COPY, PAGE_DESCRIPTIONS } from '../constants/accessibility'

import { HTTP_METHODS, PAGINATION_DEFAULTS } from '../constants/api'
import { ROLES } from '../constants/roles'

import { DISPLAY_TOKENS, formatOrderCode, RECORD_STATUS } from '../constants/status'
import { TABLE_COPY } from '../constants/table'
import { VALIDATION_MESSAGES } from '../constants/validation'
import { CURRENCY_COLUMNS, getColumnLabel, SITE_LOOKUP_COLUMNS } from '../constants/workspace'
import { formatCurrency, formatDateTime } from '../helpers/formatters'
import { isFieldRequired, validateOperationFields, type FieldErrors } from '../helpers/validation'

import { RefreshButton } from './RefreshButton'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { DataTable, type DataTableColumnDef } from './ui/data-table'
import { EmptyState } from './ui/empty-state'
import { FieldError } from './ui/field-error'
import { RequiredMark } from './ui/required-mark'
import { SearchableSelect } from './ui/searchable-select'
import { getStatusVariant, StatusBadge } from './ui/status-badge'

export function OperationForm({ operation, session }: { operation: Operation; session: Session }) {
  const { t, locale } = useLanguage()
  const {
    sites,
    catalog,
    suppliers,
    siteNameById: siteLabelById,
    productLabelById,
    supplierNameById: supplierLabelById,
  } = useInventoryLookups({ skip: operation.title === OPERATION_TITLES.auditHistory })
  const needsPurchaseOrders = PURCHASE_ORDER_ACTIONS.has(operation.title)
  const needsSalesOrders = SALES_ORDER_ACTIONS.has(operation.title)
  const needsCustomers =
    operation.title === OPERATION_TITLES.editCustomer ||
    operation.title === OPERATION_TITLES.newOrder ||
    needsSalesOrders
  const needsTransfers = TRANSFER_ACTIONS.has(operation.title)
  const needsCounts = COUNT_ACTIONS.has(operation.title)
  const { data: purchaseOrders = [] } = inventoryApi.usePurchaseOrdersQuery(undefined, {
    skip: !needsPurchaseOrders,
  })
  const { data: salesOrders = [] } = inventoryApi.useSalesOrdersQuery(undefined, {
    skip: !needsSalesOrders,
  })
  const { data: customers = [] } = inventoryApi.useCustomersQuery(undefined, {
    skip: !needsCustomers,
  })
  const { data: transfers = [] } = inventoryApi.useTransfersQuery(undefined, {
    skip: !needsTransfers,
  })
  const { data: cycleCounts = [] } = inventoryApi.useCycleCountsQuery(undefined, {
    skip: !needsCounts,
  })
  const customerNameById = new Map(
    customers.map((customer) => [
      customer.id,
      customer.name ?? customer.email ?? DISPLAY_TOKENS.itemFallback,
    ]),
  )
  const { data: approvals = [] } = inventoryApi.useApprovalsQuery(undefined, {
    skip: operation.title !== OPERATION_TITLES.decideApproval,
  })
  const { data: users = [] } = inventoryApi.useUsersQuery(undefined, {
    skip: session.role !== ROLES.administrator || operation.title !== OPERATION_TITLES.changeAccess,
  })
  const [execute, command] = inventoryApi.useExecuteMutation()
  const paging = useOperationPage(operation)
  const pageResult = paging.result
  const pagination = pageResult.data?.pagination
  const data = paging.enabled ? pageResult.data?.rows : command.data
  const error = paging.enabled ? pageResult.error : command.error
  const isLoading = paging.enabled ? pageResult.isFetching : command.isLoading
  const isSuccess = paging.enabled ? pageResult.isSuccess : command.isSuccess
  const errorMessage = error ? extractRtkErrorMessage(error, COPY.failed) : null
  const missingPageHeaders = paging.enabled && isSuccess && !pagination
  const [selection, setSelection] = useState<FormData>()
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [generatedRefs, setGeneratedRefs] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const key of Object.keys(operation.fields)) {
      if (key === FIELD_NAMES.reference || key === FIELD_NAMES.referenceId) {
        initial[key] = crypto.randomUUID()
      }
    }
    return initial
  })

  const isAutoFetchQuery =
    operation.method === HTTP_METHODS.get && Object.keys(operation.fields).length === 0

  useEffect(() => {
    if (isAutoFetchQuery && !paging.enabled) {
      void execute({ path: operation.path, method: operation.method })
    }
  }, [execute, isAutoFetchQuery, operation.method, operation.path, paging.enabled])

  useEffect(() => {
    if (errorMessage && !paging.enabled) {
      toast.error(errorMessage)
    }
  }, [errorMessage, paging.enabled])

  useEffect(() => {
    if (isSuccess && !isAutoFetchQuery) {
      toast.success(COPY.save)
      setGeneratedRefs((prev) => {
        const next: Record<string, string> = {}
        for (const key of Object.keys(prev)) {
          next[key] = crypto.randomUUID()
        }
        return next
      })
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
      return sites.map((site) => [site.id, `${t(site.kind)} · ${site.name}`])
    }
    if (key === FIELD_NAMES.productId && catalog.length > 0) {
      return catalog.map((product) => [product.id, `${product.name} (${product.sku})`])
    }
    if (key === FIELD_NAMES.supplierId) {
      return suppliers.map((supplier) => [supplier.id, supplier.name])
    }
    if (key === FIELD_NAMES.customerId) {
      return customers.map((customer) => [
        customer.id,
        `${customer.name ?? DISPLAY_TOKENS.itemFallback}${customer.email ? ` (${customer.email})` : ''}`,
      ])
    }
    if (key === FIELD_NAMES.id) {
      if (operation.title === OPERATION_TITLES.changeAccess) {
        return users.map((user) => [user.id, `${user.userName} (${user.email} · ${t(user.role)})`])
      }
      if (operation.title === OPERATION_TITLES.editProduct) {
        return catalog.map((product) => [product.id, `${product.name} (${product.sku})`])
      }
      if (
        operation.title === OPERATION_TITLES.editSupplier ||
        operation.title === OPERATION_TITLES.addSupplierPrice
      ) {
        return suppliers.map((supplier) => [supplier.id, supplier.name])
      }
      if (operation.title === OPERATION_TITLES.editCustomer) {
        return customers.map((customer) => [
          customer.id,
          `${customer.name ?? DISPLAY_TOKENS.itemFallback}${customer.email ? ` (${customer.email})` : ''}`,
        ])
      }
      if (operation.title === OPERATION_TITLES.decideApproval) {
        return approvals
          .filter((item) => item.status === RECORD_STATUS.pending)
          .map((item) => [
            item.id,
            `${formatLabel(item.ruleKind)} ${DISPLAY_TOKENS.versionPrefix}${item.ruleVersion} · ${item.value} vs ${item.threshold}`,
          ])
      }
      if (needsPurchaseOrders) {
        return purchaseOrders.map((order) => [
          order.id,
          `${formatOrderCode(order.id)} · ${productLabelById.get(order.productId) ?? DISPLAY_TOKENS.itemFallback} · ${order.receivedQuantity}/${order.orderedQuantity} · ${t(order.status)}`,
        ])
      }
      if (needsSalesOrders) {
        return salesOrders.map((order) => [
          order.id,
          `SO-${order.id.slice(0, 6).toUpperCase()} · ${customerNameById.get(order.customerId) ?? DISPLAY_TOKENS.itemFallback} · ${productLabelById.get(order.productId) ?? DISPLAY_TOKENS.itemFallback} · ${order.shippedQuantity}/${order.orderedQuantity} · ${t(order.status)}`,
        ])
      }
      if (needsTransfers) {
        return transfers.map((transfer) => [
          transfer.id,
          `TRF-${transfer.id.slice(0, 6).toUpperCase()} · ${productLabelById.get(transfer.productId) ?? DISPLAY_TOKENS.itemFallback} · ${siteLabelById.get(transfer.sourceSiteId) ?? ''} → ${siteLabelById.get(transfer.destinationSiteId) ?? ''} · ${transfer.requestedQuantity} · ${t(transfer.status)}`,
        ])
      }
      if (needsCounts) {
        return cycleCounts.map((count) => [
          count.id,
          `CNT-${count.id.slice(0, 6).toUpperCase()} · ${productLabelById.get(count.productId) ?? DISPLAY_TOKENS.itemFallback} · ${siteLabelById.get(count.siteId) ?? ''} · ${count.countedQuantity} · ${t(count.status)}`,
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
          {t(value ? A11Y_COPY.yesLabel : A11Y_COPY.noLabel)}
        </StatusBadge>
      )
    }

    if (typeof value === 'string') {
      if (column === 'status') {
        return <StatusBadge variant={getStatusVariant(value)}>{t(value)}</StatusBadge>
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
        return <span className="text-muted-foreground">{formatDateTime(value, locale)}</span>
      }
    }

    if (typeof value === 'number' && CURRENCY_COLUMNS.has(column)) {
      return (
        <span className="font-medium tabular-nums">{formatCurrency(value, undefined, locale)}</span>
      )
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
          <CardTitle>{t(operation.title)}</CardTitle>
          <CardDescription>
            {t(PAGE_DESCRIPTIONS[operation.title] ?? A11Y_COPY.noDescription)}
          </CardDescription>
        </div>
        {isAutoFetchQuery && (
          <RefreshButton
            loading={isLoading}
            onClick={() => {
              if (paging.enabled) {
                void pageResult.refetch()
              } else {
                void execute({ path: operation.path, method: operation.method })
              }
            }}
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
              if (isReferenceField) {
                return <input key={key} type="hidden" name={key} value={generatedRefs[key] ?? ''} />
              }

              if (
                operation.title === OPERATION_TITLES.newOrder &&
                key === FIELD_NAMES.allowBackorder
              ) {
                return <input key={key} type="hidden" name={key} value={COPY.booleanFalse} />
              }

              const required = isFieldRequired(key)
              const choices = getChoices(key, type)

              return (
                <label key={key} className="min-w-0">
                  <span>
                    {t(getFriendlyFieldLabel(operation.title, key))}
                    {required && <RequiredMark />}
                  </span>
                  {choices ? (
                    <SearchableSelect
                      name={key}
                      options={choices.map(([value, text]) => [value, t(text)] as const)}
                      placeholder={t(COPY.none)}
                      searchPlaceholder={t(TABLE_COPY.defaultSearchPlaceholder)}
                      emptyMessage={t(TABLE_COPY.defaultEmptyMessage)}
                      required={required}
                      invalid={Boolean(fieldErrors[key])}
                      onChange={() => clearFieldError(key)}
                    />
                  ) : (
                    <Input
                      name={key}
                      required={required}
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
              {t(isLoading ? COPY.loading : operation.title)}
            </Button>
          </form>
        )}

        {Object.keys(fieldErrors).length > 0 && (
          <p role="alert" className="text-destructive text-sm">
            {t(VALIDATION_MESSAGES.fixHighlightedFields)}
          </p>
        )}

        {isLoading && isAutoFetchQuery && (
          <p role="status" aria-live="polite" className="text-muted-foreground text-sm">
            {t(COPY.loading)}
          </p>
        )}

        {(errorMessage || missingPageHeaders) && (
          <p role="alert" className="text-destructive text-sm">
            {t(errorMessage ?? TABLE_COPY.pageUnavailable)}
          </p>
        )}

        {isSuccess && (
          <section aria-live="polite" aria-busy={isLoading} className="grid min-w-0 gap-3">
            {data == null ? (
              <p className="rounded-lg border p-4 text-sm">{t(COPY.save)}</p>
            ) : Array.isArray(data) && data.length === 0 ? (
              <EmptyState message={t(COPY.empty)} bordered />
            ) : Array.isArray(data) ? (
              <DataTable
                data={data as Record<string, unknown>[]}
                searchPlaceholder={TABLE_COPY.defaultSearchPlaceholder}
                exportTitle={t(operation.title)}
                showTools
                serverPaged={paging.enabled}
                defaultPageSize={paging.enabled ? PAGINATION_DEFAULTS.pageSize : undefined}
                emptyMessage={t(COPY.empty)}
                columns={Object.keys((data[0] as Record<string, unknown>) ?? {})
                  .filter((col) => isVisibleColumn(col, operation.title))
                  .map((col): DataTableColumnDef<Record<string, unknown>> => ({
                    id: col,
                    accessorFn: (row) => resolveDisplayText(col, row[col]),
                    header: t(getColumnLabel(col, formatLabel)),
                    cell: ({ row }) => renderCellValue(col, row.original[col]),
                  }))}
              />
            ) : (
              <dl className="grid gap-2 rounded-lg border bg-muted/40 p-4 text-sm">
                {Object.entries(data)
                  .filter(([name]) => isVisibleColumn(name, operation.title))
                  .map(([name, value]) => (
                    <div className="grid gap-1 sm:grid-cols-[10rem_1fr]" key={name}>
                      <dt className="text-muted-foreground">
                        {t(getColumnLabel(name, formatLabel))}
                      </dt>
                      <dd className="break-all">{renderCellValue(name, value)}</dd>
                    </div>
                  ))}
              </dl>
            )}
            {pagination && (pagination.totalCount > 0 || pagination.page > 1) && (
              <ServerPageControls
                pagination={pagination}
                busy={isLoading}
                onPage={paging.changePage}
                onPageSize={paging.changeSize}
              />
            )}
          </section>
        )}
      </CardContent>
    </Card>
  )
}
