import { afterEach, expect, it, vi } from 'vitest'
import { dismissToast, subscribeToasts, toast, type ToastItem } from './toast'

afterEach(() => {
  vi.useRealTimers()
})

it('pushes and dismisses success, warning, error and info toasts', () => {
  let latest: ToastItem[] = []
  const unsubscribe = subscribeToasts((items) => {
    latest = items
  })

  const id = toast.success('Saved')
  expect(latest.at(-1)?.variant).toBe('success')
  expect(latest.at(-1)?.message).toBe('Saved')

  toast.warning('Check password')
  toast.error('Failed')
  toast.info('Signed out')
  dismissToast(id)
  expect(latest.some((item) => item.id === id)).toBe(false)

  for (const item of [...latest]) {
    dismissToast(item.id)
  }
  unsubscribe()
})
