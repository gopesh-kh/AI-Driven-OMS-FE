import type { AccessRole } from '../../constants/roles'
import type { HttpMethod } from '../../constants/api'
export interface Operation {
  title: string
  method: HttpMethod
  path: string
  fields: Record<string, string>
  roles: readonly AccessRole[]
}
