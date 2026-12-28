import { cn } from '../../helpers/styles'

export interface EmptyStateProps {
  message: string
  bordered?: boolean
  className?: string
}

export function EmptyState({ message, bordered = false, className }: EmptyStateProps) {
  return (
    <p
      className={cn(
        'px-4 py-8 text-center text-muted-foreground text-sm',
        bordered && 'rounded-lg border',
        className,
      )}
    >
      {message}
    </p>
  )
}
