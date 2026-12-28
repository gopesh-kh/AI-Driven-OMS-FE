import { useLanguage } from '../hooks/useLanguage'
import { Check, Send } from 'lucide-react'
import { type Session } from '../services/session'
import { inventoryApi, type PurchaseOrderRow } from '../services/api'

import { toast } from '../services/toast'

import { COPY, OPERATION_TITLES } from '../constants/copy'
import { PAGE_DESCRIPTIONS } from '../constants/accessibility'

import { API_PATHS, HTTP_METHODS } from '../constants/api'
import { ROLES } from '../constants/roles'

import { DISPLAY_TOKENS, formatOrderCode, RECORD_STATUS } from '../constants/status'

import { WORKSPACE_COPY } from '../constants/workspace'
import { formatCurrency } from '../helpers/formatters'

import { RefreshButton } from './RefreshButton'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'

import { DataTable, type DataTableColumnDef } from './ui/data-table'
import { EmptyState } from './ui/empty-state'

import { getStatusVariant, StatusBadge } from './ui/status-badge'

export function PurchaseOrdersView({ session }: { session: Session }) {
  const { t, locale } = useLanguage()
  const { data: orders = [], isLoading, refetch } = inventoryApi.usePurchaseOrdersQuery()
  const { data: sites = [] } = inventoryApi.useSitesQuery()
  const { data: catalog = [] } = inventoryApi.useCatalogQuery()
  const { data: suppliers = [] } = inventoryApi.useSuppliersQuery()
  const [execute, { isLoading: isActing }] = inventoryApi.useExecuteMutation()

  const siteById = new Map(sites.map((s) => [s.id, s.name]))
  const productById = new Map(catalog.map((p) => [p.id, `${p.name} (${p.sku})`]))
  const supplierById = new Map(suppliers.map((s) => [s.id, s.name]))

  const isAdmin = session.role === ROLES.administrator
  const isBuyer = session.role === ROLES.procurementOfficer

  async function runAction(pathTemplate: string, orderId: string, label: string) {
    const result = await execute({
      path: pathTemplate.replace(':id', encodeURIComponent(orderId)),
      method: HTTP_METHODS.post,
    })
    if ('error' in result) {
      toast.error(COPY.failed)
    } else {
      toast.success(label)
      void refetch()
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4 border-b">
        <div className="min-w-0 flex-1 space-y-1">
          <CardTitle>{OPERATION_TITLES.purchaseOrders}</CardTitle>
          <CardDescription>{t(PAGE_DESCRIPTIONS[OPERATION_TITLES.purchaseOrders])}</CardDescription>
        </div>
        <RefreshButton onClick={() => void refetch()} loading={isLoading} />
      </CardHeader>
      <CardContent className="pt-5">
        {orders.length === 0 ? (
          <EmptyState message={t(COPY.empty)} />
        ) : (
          <DataTable
            data={orders as unknown as Record<string, unknown>[]}
            searchPlaceholder={t(WORKSPACE_COPY.searchPurchaseOrders)}
            exportTitle={t(OPERATION_TITLES.purchaseOrders)}
            showTools
            emptyMessage={t(COPY.empty)}
            columns={
              [
                {
                  accessorKey: 'id',
                  header: t(WORKSPACE_COPY.colOrder),
                  cell: ({ row }) => (
                    <span className="font-medium text-primary">
                      {formatOrderCode(String(row.original.id))}
                    </span>
                  ),
                },
                {
                  id: 'supplier',
                  accessorFn: (row) =>
                    supplierById.get(String(row.supplierId)) ?? DISPLAY_TOKENS.emptyPlaceholder,
                  header: t(WORKSPACE_COPY.colSupplier),
                },
                {
                  id: 'product',
                  accessorFn: (row) =>
                    productById.get(String(row.productId)) ?? DISPLAY_TOKENS.emptyPlaceholder,
                  header: t(WORKSPACE_COPY.colProduct),
                },
                {
                  id: 'location',
                  accessorFn: (row) =>
                    siteById.get(String(row.siteId)) ?? DISPLAY_TOKENS.emptyPlaceholder,
                  header: t(WORKSPACE_COPY.colLocation),
                },
                {
                  id: 'quantity',
                  accessorFn: (row) => `${row.receivedQuantity} / ${row.orderedQuantity}`,
                  header: t(WORKSPACE_COPY.colQtyRatio),
                },
                {
                  accessorKey: 'totalAmount',
                  header: t(WORKSPACE_COPY.colTotal),
                  cell: ({ row }) => (
                    <span className="font-semibold tabular-nums">
                      {formatCurrency(Number(row.original.totalAmount), undefined, locale)}
                    </span>
                  ),
                },
                {
                  accessorKey: 'status',
                  header: t(WORKSPACE_COPY.colStatus),
                  cell: ({ row }) => {
                    const status = String(row.original.status)
                    return <StatusBadge variant={getStatusVariant(status)}>{t(status)}</StatusBadge>
                  },
                },
                {
                  id: 'actions',
                  header: t(WORKSPACE_COPY.colActions),
                  enableSorting: false,
                  cell: ({ row }) => {
                    const order = row.original as unknown as PurchaseOrderRow
                    return (
                      <div className="flex items-center gap-1.5">
                        {order.status === RECORD_STATUS.draft && (isAdmin || isBuyer) && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isActing}
                            onClick={() =>
                              void runAction(
                                API_PATHS.purchaseOrderSubmit,
                                order.id,
                                WORKSPACE_COPY.orderSubmittedToast,
                              )
                            }
                          >
                            <Send className="size-3" />
                            <span>{t(WORKSPACE_COPY.submitAction)}</span>
                          </Button>
                        )}
                        {order.status === RECORD_STATUS.submitted && isAdmin && (
                          <Button
                            size="sm"
                            disabled={isActing}
                            onClick={() =>
                              void runAction(
                                API_PATHS.purchaseOrderApprove,
                                order.id,
                                WORKSPACE_COPY.orderApprovedToast,
                              )
                            }
                          >
                            <Check className="size-3" />
                            <span>{t(WORKSPACE_COPY.approveAction)}</span>
                          </Button>
                        )}
                        {order.status === RECORD_STATUS.approved && (isAdmin || isBuyer) && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isActing}
                            onClick={() =>
                              void runAction(
                                API_PATHS.purchaseOrderSend,
                                order.id,
                                WORKSPACE_COPY.orderSentToast,
                              )
                            }
                          >
                            <Send className="size-3" />
                            <span>{t(WORKSPACE_COPY.sendAction)}</span>
                          </Button>
                        )}
                      </div>
                    )
                  },
                },
              ] satisfies DataTableColumnDef<Record<string, unknown>>[]
            }
          />
        )}
      </CardContent>
    </Card>
  )
}
