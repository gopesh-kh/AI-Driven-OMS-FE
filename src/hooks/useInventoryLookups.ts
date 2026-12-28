import { useMemo } from 'react'
import { inventoryApi } from '../services/api'

export interface UseInventoryLookupsOptions {
  skip?: boolean
}

export function useInventoryLookups(options?: UseInventoryLookupsOptions) {
  const skip = options?.skip ?? false
  const { data: sites = [] } = inventoryApi.useSitesQuery(undefined, { skip })
  const { data: catalog = [] } = inventoryApi.useCatalogQuery(undefined, { skip })
  const { data: suppliers = [] } = inventoryApi.useSuppliersQuery(undefined, { skip })

  const siteNameById = useMemo(() => new Map(sites.map((site) => [site.id, site.name])), [sites])
  const productLabelById = useMemo(
    () => new Map(catalog.map((product) => [product.id, `${product.name} (${product.sku})`])),
    [catalog],
  )
  const supplierNameById = useMemo(
    () => new Map(suppliers.map((supplier) => [supplier.id, supplier.name])),
    [suppliers],
  )

  return {
    sites,
    catalog,
    suppliers,
    siteNameById,
    productLabelById,
    supplierNameById,
  }
}
