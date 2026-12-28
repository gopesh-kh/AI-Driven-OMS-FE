export const LOCALE_CONFIG = {
  defaultLocale:
    typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en-US',
  defaultCurrency: 'USD',
  timeZone: undefined as string | undefined,
} as const
