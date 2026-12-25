import { inventoryApi } from '../services/api'
import { COUNT_COPY, FIELD_NAMES, STOCK_PREVIEW } from '../constants/copy'
export function StockPreview({ selection }: { selection: FormData | undefined }) {
  const { data = [] } = inventoryApi.useBalancesQuery()
  const product = selection?.get(FIELD_NAMES.productId)
  const site = selection?.get(FIELD_NAMES.sourceSiteId) ?? selection?.get(FIELD_NAMES.siteId)
  const balance = data.find((item) => item.siteId === site && item.productId === product)
  const counted = selection?.get(FIELD_NAMES.countedQuantity)
  if (balance && counted != null && counted !== '' && Number.isInteger(Number(counted))) {
    const variance = Number(counted) - balance.onHand
    return (
      <output className="sm:col-span-2">
        {COUNT_COPY.expected} {balance.onHand} · {COUNT_COPY.variance} {variance}
        {variance !== 0 ? ' · ' + COUNT_COPY.pending : ''}
      </output>
    )
  }
  return (
    <output className="sm:col-span-2">
      {!site || !product
        ? STOCK_PREVIEW.missing
        : balance
          ? STOCK_PREVIEW.available + ' · ' + balance.available
          : STOCK_PREVIEW.unavailable}
    </output>
  )
}
