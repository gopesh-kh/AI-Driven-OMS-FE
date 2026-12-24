import { TOAST_DEFAULTS, TOAST_VARIANTS, type ToastVariant } from '../constants/toast'
import { type ToastItem } from '../types/interfaces/toastItem'

export type { ToastItem }

type Listener = (items: ToastItem[]) => void

let nextId = 1
let items: ToastItem[] = []
const listeners = new Set<Listener>()
const timers = new Map<number, ReturnType<typeof setTimeout>>()

function emit() {
  for (const listener of listeners) {
    listener(items)
  }
}

export function dismissToast(id: number) {
  const timer = timers.get(id)
  if (timer) {
    clearTimeout(timer)
    timers.delete(id)
  }

  items = items.filter((item) => item.id !== id)
  emit()
}

export function pushToast(
  variant: ToastVariant,
  message: string,
  durationMs: number = TOAST_DEFAULTS.durationMs,
) {
  const existing = items.find((item) => item.variant === variant && item.message === message)
  if (existing) {
    return existing.id
  }

  const id = nextId++
  items = [...items, { id, variant, message }].slice(-TOAST_DEFAULTS.maxVisible)
  emit()

  if (durationMs > 0) {
    timers.set(
      id,
      setTimeout(() => dismissToast(id), durationMs),
    )
  }

  return id
}

export function subscribeToasts(listener: Listener) {
  listeners.add(listener)
  listener(items)
  return () => {
    listeners.delete(listener)
  }
}

export const toast = {
  success: (message: string) => pushToast(TOAST_VARIANTS.success, message),
  error: (message: string) => pushToast(TOAST_VARIANTS.error, message),
  warning: (message: string) => pushToast(TOAST_VARIANTS.warning, message),
  info: (message: string) => pushToast(TOAST_VARIANTS.info, message),
  dismiss: dismissToast,
}
