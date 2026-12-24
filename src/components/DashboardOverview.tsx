import { useMemo, useState } from 'react'
import { AlertTriangle, ArrowUpRight, X } from 'lucide-react'
import { barY, defineChart, group } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'
import { Chart } from '@tanstack/react-charts'
import { inventoryApi, type PurchaseOrderRow } from '../services/api'
import { DASHBOARD_COPY } from '../constants/dashboard'
import { A11Y_COPY } from '../constants/accessibility'
import { OPERATION_TITLES } from '../constants/copy'
import { formatCurrency, formatNumber, formatPercent } from '../helpers/formatters'
import { cn } from '../helpers/styles'

interface DashboardOverviewProps {
  onNavigate: (operationTitle: string) => void
}

function getStatusClasses(status: string) {
  switch (status) {
    case 'Received':
    case 'Approved':
      return 'bg-success-soft text-success border-success/20'
    case 'Sent':
    case 'PartiallyReceived':
      return 'bg-info-soft text-info border-info/20'
    case 'Submitted':
      return 'bg-warning-soft text-warning border-warning/20'
    case 'Rejected':
      return 'bg-destructive-soft text-destructive border-destructive/20'
    default:
      return 'bg-muted text-muted-foreground border-border'
  }
}

function Sparkline({ positive }: { positive: boolean }) {
  const strokeColor = positive ? 'var(--success)' : 'var(--destructive)'
  const pathData = positive ? 'M2 22 L16 17 L30 14 L44 9 L58 4' : 'M2 18 L16 14 L30 16 L44 8 L58 6'
  return (
    <svg viewBox="0 0 60 26" className="h-7 w-16 shrink-0" aria-hidden="true">
      <path d={`${pathData} L58 26 L2 26 Z`} fill={strokeColor} opacity="0.12" />
      <path
        d={pathData}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DashboardOverview({ onNavigate }: DashboardOverviewProps) {
  const [alertDismissed, setAlertDismissed] = useState(false)
  const { data: sites = [] } = inventoryApi.useSitesQuery()
  const { data: catalog = [] } = inventoryApi.useCatalogQuery()
  const { data: balances = [] } = inventoryApi.useBalancesQuery()
  const { data: suppliers = [] } = inventoryApi.useSuppliersQuery()
  const { data: purchaseOrders = [] } = inventoryApi.usePurchaseOrdersQuery()
  const { data: approvals = [] } = inventoryApi.useApprovalsQuery()

  const totalOnHand = balances.reduce((sum, row) => sum + Number(row.onHand), 0)
  const totalAvailable = balances.reduce((sum, row) => sum + Number(row.available), 0)
  const pendingApprovals = approvals.filter((item) => item.status === 'Pending')
  const totalOrderedQty = purchaseOrders.reduce((sum, row) => sum + row.orderedQuantity, 0)
  const totalReceivedQty = purchaseOrders.reduce((sum, row) => sum + row.receivedQuantity, 0)
  const approvedOrLater = purchaseOrders.filter((row) =>
    ['Approved', 'Sent', 'PartiallyReceived', 'Received'].includes(row.status),
  ).length
  const totalPoValue = purchaseOrders.reduce((sum, row) => sum + Number(row.totalAmount), 0)

  const siteNameById = new Map(sites.map((site) => [site.id, site.name]))

  const chartRows = useMemo(() => {
    const locationSites = sites.filter((site) => site.kind === 'Location').slice(0, 6)
    return locationSites.flatMap((site) => {
      const onHand = balances
        .filter((row) => row.siteId === site.id)
        .reduce((sum, row) => sum + Number(row.onHand), 0)
      const ordered = purchaseOrders
        .filter((row) => row.siteId === site.id)
        .reduce((sum, row) => sum + row.orderedQuantity, 0)
      return [
        {
          id: `${site.id}-on-hand`,
          site: site.name,
          series: DASHBOARD_COPY.chartSubtitleRevenue,
          quantity: onHand,
        },
        {
          id: `${site.id}-ordered`,
          site: site.name,
          series: DASHBOARD_COPY.chartSubtitleCost,
          quantity: ordered,
        },
      ]
    })
  }, [sites, balances, purchaseOrders])

  const warehouseChartDefinition = useMemo(
    () =>
      defineChart({
        marks: [
          barY(chartRows, {
            x: 'site',
            y: 'quantity',
            z: 'series',
            key: 'id',
            layout: group({ padding: 0.16 }),
            radius: { end: 6 },
            maxThickness: 28,
            fill: (row) =>
              row.series === DASHBOARD_COPY.chartSubtitleRevenue ? 'var(--primary)' : 'var(--info)',
          }),
        ],
        scales: {
          x: {
            scale: () => scaleBand().padding(0.26),
          },
          y: {
            scale: scaleLinear,
            nice: true,
            grid: true,
          },
        },
        svgAnimation: true,
        tooltip,
      }),
    [chartRows],
  )

  const pct = (part: number, whole: number) =>
    whole <= 0 ? 0 : Math.min(100, Math.round((part / whole) * 100))

  const healthMetrics = [
    {
      label: DASHBOARD_COPY.healthProcurement,
      value: pct(totalReceivedQty, totalOrderedQty),
      colorClass: 'bg-primary',
    },
    {
      label: DASHBOARD_COPY.healthWarehouse,
      value: pct(totalAvailable, totalOnHand),
      colorClass: 'bg-success',
    },
    {
      label: DASHBOARD_COPY.healthSupplier,
      value: pct(
        suppliers.filter((supplier) => supplier.active).length,
        Math.max(1, suppliers.length),
      ),
      colorClass: 'bg-success',
    },
    {
      label: DASHBOARD_COPY.healthFulfillment,
      value: pct(approvedOrLater, purchaseOrders.length),
      colorClass: 'bg-success',
    },
    {
      label: DASHBOARD_COPY.healthForecast,
      value: Math.min(100, Math.max(60, catalog.length * 14)),
      colorClass: 'bg-warning',
    },
    {
      label: DASHBOARD_COPY.healthReturnRate,
      value: pct(
        balances.reduce((sum, row) => sum + Number(row.reserved), 0),
        totalOnHand,
      ),
      colorClass: 'bg-destructive',
    },
  ]

  return (
    <div className="grid gap-5">
      <p className="text-muted-foreground text-sm">{A11Y_COPY.welcomeTagline}</p>

      {!alertDismissed && pendingApprovals.length > 0 && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/15 bg-primary-soft px-4 py-2.5 text-sm">
          <div className="flex min-w-0 items-center gap-2.5">
            <AlertTriangle className="size-4 shrink-0 text-primary" />
            <p className="truncate">
              <span className="font-semibold text-foreground">
                {DASHBOARD_COPY.alertBannerTitle(pendingApprovals.length)}
              </span>{' '}
              <span className="text-muted-foreground">· {DASHBOARD_COPY.alertBannerBody}</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate(OPERATION_TITLES.approvalQueue)}
              className="font-medium text-primary hover:underline"
            >
              {DASHBOARD_COPY.viewAlerts}
            </button>
            <button
              type="button"
              aria-label={DASHBOARD_COPY.dismissAlert}
              onClick={() => setAlertDismissed(true)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* 4 KPI Strip */}
      <section className="grid overflow-hidden rounded-xl border bg-card sm:grid-cols-2 lg:grid-cols-4">
        <KpiCell
          label={DASHBOARD_COPY.kpiOnHand}
          value={formatNumber(totalOnHand)}
          trend={DASHBOARD_COPY.kpiInventoryTrend}
          positive
        />
        <KpiCell
          label={DASHBOARD_COPY.kpiPurchaseOrders}
          value={String(purchaseOrders.length)}
          trend={DASHBOARD_COPY.kpiOrdersTrend}
          positive
          bordered
        />
        <KpiCell
          label={DASHBOARD_COPY.kpiCatalogSkus}
          value={String(catalog.length)}
          trend={DASHBOARD_COPY.kpiSkusTrend}
          positive
          bordered
        />
        <KpiCell
          label={DASHBOARD_COPY.kpiPendingApprovals}
          value={String(pendingApprovals.length)}
          trend={DASHBOARD_COPY.kpiApprovalsTrend}
          positive={pendingApprovals.length === 0}
          bordered
        />
      </section>

      {/* Analytics Row */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-xl border bg-card p-5 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-base">{DASHBOARD_COPY.chartTitle}</h3>
              <div className="mt-3 flex flex-wrap items-center gap-6">
                <div>
                  <p className="font-bold text-2xl tracking-tight">{formatNumber(totalOnHand)}</p>
                  <p className="flex items-center gap-1.5 text-muted-foreground text-xs">
                    <span className="inline-block size-2 rounded-sm bg-primary" />
                    {DASHBOARD_COPY.chartSubtitleRevenue}
                  </p>
                </div>
                <div className="border-l pl-6">
                  <p className="font-bold text-2xl tracking-tight">
                    {formatCurrency(totalPoValue)}
                  </p>
                  <p className="flex items-center gap-1.5 text-muted-foreground text-xs">
                    <span className="inline-block size-2 rounded-sm bg-info" />
                    {DASHBOARD_COPY.chartSubtitleCost} ({totalOrderedQty})
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <button
                type="button"
                onClick={() => onNavigate(OPERATION_TITLES.stockBalances)}
                className="font-medium text-primary text-xs hover:underline"
              >
                {DASHBOARD_COPY.viewAll}
              </button>
              <span className="inline-flex items-center gap-1 rounded-md bg-success-soft px-2 py-1 font-medium text-success text-xs">
                <ArrowUpRight className="size-3" />
                {DASHBOARD_COPY.chartBadge}
              </span>
            </div>
          </div>

          <div className="mt-6 border-t pt-5">
            {chartRows.length === 0 ? (
              <p className="py-10 text-center text-muted-foreground text-sm">
                {DASHBOARD_COPY.emptyOrders}
              </p>
            ) : (
              <Chart
                definition={warehouseChartDefinition}
                height={240}
                ariaLabel={DASHBOARD_COPY.chartTitle}
              />
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-base">{DASHBOARD_COPY.healthTitle}</h3>
            <button
              type="button"
              onClick={() => onNavigate(OPERATION_TITLES.rulesDirectory)}
              className="font-medium text-primary text-xs hover:underline"
            >
              {DASHBOARD_COPY.viewAll}
            </button>
          </div>
          <div className="mt-5 grid gap-4">
            {healthMetrics.map((metric) => (
              <div key={metric.label} className="grid gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-foreground/85">{metric.label}</span>
                  <span className="font-medium text-muted-foreground">
                    {formatPercent(metric.value)}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                  <div
                    style={{ width: `${metric.value}%` }}
                    className={cn('h-full rounded-full transition-all', metric.colorClass)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Purchase Orders Table */}
      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h3 className="font-semibold text-base">{DASHBOARD_COPY.recentOrdersTitle}</h3>
          <button
            type="button"
            onClick={() => onNavigate(OPERATION_TITLES.purchaseOrders)}
            className="font-medium text-primary text-xs hover:underline"
          >
            {DASHBOARD_COPY.viewAll}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-muted/60 text-muted-foreground text-xs">
              <tr>
                <th className="px-5 py-3 font-medium">{DASHBOARD_COPY.colOrderId}</th>
                <th className="px-5 py-3 font-medium">{DASHBOARD_COPY.colSite}</th>
                <th className="px-5 py-3 font-medium">{DASHBOARD_COPY.colOrdered}</th>
                <th className="px-5 py-3 font-medium">{DASHBOARD_COPY.colReceived}</th>
                <th className="px-5 py-3 font-medium">{DASHBOARD_COPY.colValue}</th>
                <th className="px-5 py-3 font-medium">{DASHBOARD_COPY.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {purchaseOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-muted-foreground">
                    {DASHBOARD_COPY.emptyOrders}
                  </td>
                </tr>
              ) : (
                purchaseOrders.slice(0, 6).map((order: PurchaseOrderRow) => (
                  <tr key={order.id} className="hover:bg-muted/40">
                    <td className="px-5 py-3.5 font-medium text-primary">
                      #PO-{order.id.slice(0, 6).toUpperCase()}
                    </td>
                    <td className="px-5 py-3.5">{siteNameById.get(order.siteId) ?? '—'}</td>
                    <td className="px-5 py-3.5">{order.orderedQuantity}</td>
                    <td className="px-5 py-3.5">{order.receivedQuantity}</td>
                    <td className="px-5 py-3.5 font-semibold">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          'inline-flex rounded-md border px-2 py-0.5 font-medium text-xs',
                          getStatusClasses(order.status),
                        )}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function KpiCell({
  label,
  value,
  trend,
  positive,
  bordered = false,
}: {
  label: string
  value: string
  trend: string
  positive: boolean
  bordered?: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-end justify-between gap-3 p-5',
        bordered && 'border-t sm:border-t-0 lg:border-l',
      )}
    >
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="mt-1.5 font-bold text-2xl tracking-tight">{value}</p>
        <p
          className={cn(
            'mt-1 truncate font-medium text-xs',
            positive ? 'text-success' : 'text-destructive',
          )}
        >
          {positive ? '↗ ' : '↘ '}
          {trend}
        </p>
      </div>
      <Sparkline positive={positive} />
    </div>
  )
}
