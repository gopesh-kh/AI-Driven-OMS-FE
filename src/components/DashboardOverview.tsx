import { inventoryApi } from '../services/api'
import { DASHBOARD_COPY } from '../constants/dashboard'
import { COPY, OPERATION_TITLES } from '../constants/copy'
import { useLanguage } from '../hooks/useLanguage'
import { formatCurrency, formatNumber } from '../helpers/formatters'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'

interface DashboardOverviewProps {
  onNavigate: (operationTitle: string) => void
  canNavigate: (operationTitle: string) => boolean
}

export function DashboardOverview({ onNavigate, canNavigate }: DashboardOverviewProps) {
  const { t, locale } = useLanguage()
  const { data, isLoading, isError, refetch } = inventoryApi.useDashboardQuery()

  if (!data) {
    return (
      <div className="space-y-3" role="status">
        <p>{t(isLoading ? COPY.loading : COPY.failed)}</p>
        {isError && (
          <Button variant="outline" onClick={() => void refetch()}>
            {t(DASHBOARD_COPY.syncButton)}
          </Button>
        )}
      </div>
    )
  }

  const units = (value: number) => formatNumber(value, locale)
  const indicators = [
    {
      label: DASHBOARD_COPY.kpiOnHand,
      value: units(data.totalOnHand),
      task: OPERATION_TITLES.stockBalances,
    },
    {
      label: DASHBOARD_COPY.healthWarehouse,
      value: units(data.totalAvailable),
      task: OPERATION_TITLES.stockBalances,
    },
    {
      label: DASHBOARD_COPY.shortages,
      value: units(data.shortages),
      task: OPERATION_TITLES.activityReport,
    },
    {
      label: DASHBOARD_COPY.kpiPurchaseOrders,
      value: units(data.openPurchaseOrders),
      task: OPERATION_TITLES.purchaseOrders,
    },
    {
      label: DASHBOARD_COPY.transit,
      value: units(data.inTransitTransfers),
      task: OPERATION_TITLES.transfers,
    },
    {
      label: DASHBOARD_COPY.value,
      value: formatCurrency(data.stockValue, undefined, locale),
      task: OPERATION_TITLES.valuationReport,
    },
  ]

  return (
    <div className="space-y-4">
      {isError && <p role="status">{t(COPY.failed)}</p>}
      {data.pendingApprovals > 0 && canNavigate(OPERATION_TITLES.approvalQueue) && (
        <Button variant="outline" onClick={() => onNavigate(OPERATION_TITLES.approvalQueue)}>
          {t(DASHBOARD_COPY.kpiPendingApprovals)} ({units(data.pendingApprovals)})
        </Button>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {indicators.map(({ label, value, task }) => (
          <Card key={label}>
            <CardHeader>
              <CardTitle className="text-sm font-medium">{t(label)}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-2xl font-semibold tabular-nums">{value}</p>
              {canNavigate(task) && (
                <Button variant="link" className="h-auto p-0" onClick={() => onNavigate(task)}>
                  {t(task)}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
