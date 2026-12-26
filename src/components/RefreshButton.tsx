import { useLanguage } from '../hooks/useLanguage'
import { RefreshCw } from 'lucide-react'
import { DASHBOARD_COPY } from '../constants/dashboard'
import { cn } from '../helpers/styles'
import { Button } from './ui/button'

export interface RefreshButtonProps {
  onClick: () => void
  loading?: boolean
  hideLabelOnMobile?: boolean
}

export function RefreshButton({
  onClick,
  loading = false,
  hideLabelOnMobile = false,
}: RefreshButtonProps) {
  const { t } = useLanguage()
  return (
    <Button
      aria-label={t(DASHBOARD_COPY.syncButton)}
      variant="outline"
      size="sm"
      onClick={onClick}
      disabled={loading}
    >
      <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} aria-hidden="true" />
      <span className={hideLabelOnMobile ? 'hidden sm:inline' : undefined}>
        {t(DASHBOARD_COPY.syncButton)}
      </span>
    </Button>
  )
}
