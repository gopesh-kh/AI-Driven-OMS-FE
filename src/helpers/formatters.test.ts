import { describe, expect, it } from 'vitest'
import { formatCurrency, formatDateTime, formatNumber, formatPercent } from './formatters'

describe('locale formatters', () => {
  it('formats numbers, currency and percentages using the provided locale', () => {
    expect(formatNumber(12345, 'en-US')).toBe('12,345')
    expect(formatCurrency(1299.5, 'USD', 'en-US')).toBe('$1,299.50')
    expect(formatPercent(75, 'en-US')).toBe('75%')
  })

  it('formats valid ISO dates and falls back safely for invalid input', () => {
    expect(formatDateTime('not-a-date', 'en-US')).toBe('not-a-date')
    expect(formatDateTime('2026-12-24T10:30:00Z', 'en-US')).toContain('2026')
  })
})
