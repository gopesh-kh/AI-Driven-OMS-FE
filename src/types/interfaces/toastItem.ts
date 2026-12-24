import { type ToastVariant } from '../../constants/toast'

export interface ToastItem {
  id: number
  variant: ToastVariant
  message: string
}
