export const TOAST_VARIANTS = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info',
} as const

export type ToastVariant = (typeof TOAST_VARIANTS)[keyof typeof TOAST_VARIANTS]

export const TOAST_DEFAULTS = {
  durationMs: 4500,
  maxVisible: 5,
  dismissLabel: 'Dismiss notification',
  regionLabel: 'Notifications',
} as const
