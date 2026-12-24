import { afterEach, expect, it, vi } from 'vitest'
import { dismissToast, subscribeToasts, toast, type ToastItem } from './toast'

afterEach(() => {
  vi.useRealTimers()
})

it('pushes, deduplicates and dismisses success, warning, error and info toasts', () => {
  let latest: ToastItem[] = []
  const unsubscribe = subscribeToasts((items) => {
    latest = items
  })

  const id = toast.success('Saved')
  const duplicateId = toast.success('Saved')
  expect(duplicateId).toBe(id)
  expect(latest).toHaveLength(1)
  expect(latest[0]?.variant).toBe('success')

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
