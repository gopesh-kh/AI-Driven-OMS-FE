import { useEffect, useState } from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { TOAST_DEFAULTS, TOAST_VARIANTS, type ToastVariant } from '../../constants/toast'
import { dismissToast, subscribeToasts, type ToastItem } from '../../services/toast'
import { useLanguage } from '../../hooks/useLanguage'
import { cn } from '../../helpers/styles'

const ICON_BY_VARIANT: Record<ToastVariant, typeof Info> = {
  [TOAST_VARIANTS.success]: CheckCircle2,
  [TOAST_VARIANTS.error]: AlertCircle,
  [TOAST_VARIANTS.warning]: AlertTriangle,
  [TOAST_VARIANTS.info]: Info,
}

const ACCENT_BY_VARIANT: Record<ToastVariant, string> = {
  [TOAST_VARIANTS.success]: 'border-l-4 border-l-success',
  [TOAST_VARIANTS.error]: 'border-l-4 border-l-destructive',
  [TOAST_VARIANTS.warning]: 'border-l-4 border-l-warning',
  [TOAST_VARIANTS.info]: 'border-l-4 border-l-primary',
}

const ICON_COLOR_BY_VARIANT: Record<ToastVariant, string> = {
  [TOAST_VARIANTS.success]: 'text-success',
  [TOAST_VARIANTS.error]: 'text-destructive',
  [TOAST_VARIANTS.warning]: 'text-warning',
  [TOAST_VARIANTS.info]: 'text-primary',
}

export function Toaster() {
  const { t } = useLanguage()
  const [items, setItems] = useState<ToastItem[]>([])

  useEffect(() => subscribeToasts(setItems), [])

  if (items.length === 0) {
    return null
  }

  return (
    <section
      aria-label={t(TOAST_DEFAULTS.regionLabel)}
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {items.map((item) => {
        const Icon = ICON_BY_VARIANT[item.variant]
        const isAlert =
          item.variant === TOAST_VARIANTS.error || item.variant === TOAST_VARIANTS.warning

        return (
          <div
            key={item.id}
            role={isAlert ? 'alert' : 'status'}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-lg border bg-card p-3 text-card-foreground shadow-lg transition-all',
              ACCENT_BY_VARIANT[item.variant],
            )}
          >
            <Icon className={cn('mt-0.5 size-5 shrink-0', ICON_COLOR_BY_VARIANT[item.variant])} />
            <p className="flex-1 text-sm leading-snug">{t(item.message)}</p>
            <button
              type="button"
              aria-label={t(TOAST_DEFAULTS.dismissLabel)}
              onClick={() => dismissToast(item.id)}
              className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </section>
  )
}
