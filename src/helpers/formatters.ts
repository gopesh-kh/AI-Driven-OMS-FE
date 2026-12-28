import { LOCALE_CONFIG } from '../constants/locale'

export function formatNumber(value: number, locale = LOCALE_CONFIG.defaultLocale): string {
  return new Intl.NumberFormat(locale).format(value)
}

export function formatCurrency(
  value: number,
  currency = LOCALE_CONFIG.defaultCurrency,
  locale = LOCALE_CONFIG.defaultLocale,
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatDateTime(value: string, locale = LOCALE_CONFIG.defaultLocale): string {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return value
  }
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed)
}

export function formatPercent(value: number, locale = LOCALE_CONFIG.defaultLocale): string {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 0,
  }).format(value / 100)
}
