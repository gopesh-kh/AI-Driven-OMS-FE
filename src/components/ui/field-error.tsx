export interface FieldErrorProps {
  message?: string
}

export function FieldError({ message }: FieldErrorProps) {
  if (!message) {
    return null
  }

  return <span className="font-normal text-destructive text-xs">{message}</span>
}
