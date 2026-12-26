const PAGE_PARAMETER = 'page'
const PAGE_SIZE_PARAMETER = 'pageSize'

export function pagePath(path: string, page: number, pageSize: number): string {
  const [route, query] = path.split('?', 2)
  const params = new URLSearchParams(query)
  params.set(PAGE_PARAMETER, String(page))
  params.set(PAGE_SIZE_PARAMETER, String(pageSize))
  return `${route}?${params}`
}
