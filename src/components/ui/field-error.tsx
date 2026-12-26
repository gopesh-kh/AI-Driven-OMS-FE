import { useLanguage } from '../../hooks/useLanguage'

export interface FieldErrorProps {
  message?: string
}

export function FieldError({ message }: FieldErrorProps) {
  const { t } = useLanguage()
  if (!message) {
    return null
  }

  return <span className="font-normal text-destructive text-xs">{t(message)}</span>
}
