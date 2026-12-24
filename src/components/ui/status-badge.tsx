import { type ReactNode } from 'react'
import { RECORD_STATUS } from '../../constants/status'
import { cn } from '../../helpers/styles'

export type StatusBadgeVariant =
  'success' | 'info' | 'warning' | 'destructive' | 'primary' | 'muted'

const VARIANT_CLASSES: Record<StatusBadgeVariant, string> = {
  success: 'border-success/20 bg-success-soft text-success',
  info: 'border-info/20 bg-info-soft text-info',
  warning: 'border-warning/20 bg-warning-soft text-warning',
  destructive: 'border-destructive/20 bg-destructive-soft text-destructive',
  primary: 'border-primary/20 bg-primary-soft text-primary',
  muted: 'border-border bg-muted text-muted-foreground',
}

export function getStatusVariant(status: string): StatusBadgeVariant {
  switch (status) {
    case RECORD_STATUS.received:
    case RECORD_STATUS.approved:
      return 'success'
    case RECORD_STATUS.sent:
    case RECORD_STATUS.partiallyReceived:
      return 'info'
    case RECORD_STATUS.submitted:
    case RECORD_STATUS.pending:
      return 'warning'
    case RECORD_STATUS.rejected:
      return 'destructive'
    default:
      return 'muted'
  }
}

export interface StatusBadgeProps {
  children: ReactNode
  variant?: StatusBadgeVariant
  className?: string
}

export function StatusBadge({ children, variant = 'muted', className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 font-medium text-xs whitespace-nowrap',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
