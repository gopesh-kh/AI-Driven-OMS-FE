import { inventoryApi } from '../services/api'
import { FIELD_NAMES, STOCK_PREVIEW } from '../constants/copy'
export function StockPreview({ selection }: { selection: FormData | undefined }) {
  const { data = [] } = inventoryApi.useBalancesQuery()
  const product = selection?.get(FIELD_NAMES.productId)
  const site = selection?.get(FIELD_NAMES.sourceSiteId) ?? selection?.get(FIELD_NAMES.siteId)
  const balance = data.find((item) => item.siteId === site && item.productId === product)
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
