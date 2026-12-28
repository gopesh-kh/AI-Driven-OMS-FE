export const LANGUAGE = {
  english: 'en',
  hindi: 'hi',
  label: 'Language',
  englishLabel: 'English',
  hindiLabel: 'हिंदी',
  storageKey: 'inventory-language',
} as const

export type Language = typeof LANGUAGE.english | typeof LANGUAGE.hindi
