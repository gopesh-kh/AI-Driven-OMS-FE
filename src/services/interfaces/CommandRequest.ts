import type { HttpMethod } from '../../constants/api'
export interface CommandRequest {
  path: string
  method: HttpMethod
  body?: unknown
}
