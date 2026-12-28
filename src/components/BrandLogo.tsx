import { useLanguage } from '../hooks/useLanguage'
import { Boxes } from 'lucide-react'
import { COPY } from '../constants/copy'
import { DASHBOARD_COPY } from '../constants/dashboard'

export function BrandLogo() {
  const { t } = useLanguage()
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Boxes className="size-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="truncate font-bold text-sm leading-tight">{t(COPY.brand)}</p>
        <p className="truncate text-muted-foreground text-xs">{t(DASHBOARD_COPY.suiteSubtitle)}</p>
      </div>
    </div>
  )
}
