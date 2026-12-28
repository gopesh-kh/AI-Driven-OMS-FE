import { useLanguage } from '../hooks/useLanguage'
import { REPORTING } from '../constants/reporting'
import { inventoryApi } from '../services/api'
export function ReportScope({
  warehouse,
  days,
  onWarehouse,
  onDays,
  forecast = false,
}: {
  warehouse: string
  days: number
  onWarehouse: (value: string) => void
  onDays: (value: number) => void
  forecast?: boolean
}) {
  const { t } = useLanguage()
  const { data = [] } = inventoryApi.useSitesQuery()
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="grid min-w-0 gap-1 text-sm">
        {t(REPORTING.warehouse)}
        <select
          className="w-full min-w-0 rounded-md border bg-background p-2"
          value={warehouse}
          onChange={(event) => onWarehouse(event.target.value)}
        >
          <option value="">{t(REPORTING.all)}</option>
          {data
            .filter((site) => site.warehouseId === site.id)
            .map((site) => (
              <option key={site.id} value={site.id}>
                {site.name}
              </option>
            ))}
        </select>
      </label>
      <label className="grid min-w-0 gap-1 text-sm">
        {t(forecast ? REPORTING.horizon : REPORTING.days)}
        <select
          className="w-full min-w-0 rounded-md border bg-background p-2"
          value={days}
          onChange={(event) => onDays(Number(event.target.value))}
        >
          {(forecast ? REPORTING.horizons : REPORTING.periods).map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
    </div>
  )
}
