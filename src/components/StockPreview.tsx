import { useLanguage } from '../hooks/useLanguage'
import { inventoryApi } from '../services/api'
import { COPY, COUNT_COPY, FIELD_NAMES, STOCK_PREVIEW } from '../constants/copy'
export function StockPreview({ selection }: { selection: FormData | undefined }) {
  const { t } = useLanguage()
  const product = selection?.get(FIELD_NAMES.productId)
  const site = selection?.get(FIELD_NAMES.sourceSiteId) ?? selection?.get(FIELD_NAMES.siteId)
  const selected =
    typeof product === 'string' && product !== '' && typeof site === 'string' && site !== ''
  const { currentData: data = [], isFetching } = inventoryApi.useBalancesQuery(
    selected ? { productId: product, siteId: site, pageSize: 1 } : undefined,
    { skip: !selected },
  )
  const balance = data.find((item) => item.siteId === site && item.productId === product)
  const counted = selection?.get(FIELD_NAMES.countedQuantity)
  if (balance && counted != null && counted !== '' && Number.isInteger(Number(counted))) {
    const variance = Number(counted) - balance.onHand
    return (
      <output className="sm:col-span-2">
        {t(COUNT_COPY.expected)} {balance.onHand} · {t(COUNT_COPY.variance)} {variance}
        {variance !== 0 ? ' · ' + t(COUNT_COPY.pending) : ''}
      </output>
    )
  }
  return (
    <output className="sm:col-span-2">
      {!selected
        ? t(STOCK_PREVIEW.missing)
        : isFetching
          ? t(COPY.loading)
          : balance
            ? t(STOCK_PREVIEW.available) + ' · ' + balance.available
            : t(STOCK_PREVIEW.unavailable)}
    </output>
  )
}
