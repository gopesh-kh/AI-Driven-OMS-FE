import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { LANGUAGE, type Language } from '../constants/language'
import { HI_DYNAMIC_MESSAGES, HI_WORKFLOWS } from './locales/hi-workflows'
import { HI_TRANSLATIONS } from './locales/hi'

function readStoredLanguage(): Language {
  return typeof window !== 'undefined' &&
    window.localStorage.getItem(LANGUAGE.storageKey) === LANGUAGE.hindi
    ? LANGUAGE.hindi
    : LANGUAGE.english
}

const initialLanguage = readStoredLanguage()

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources: {
      [LANGUAGE.english]: { translation: {} },
      [LANGUAGE.hindi]: { translation: { ...HI_TRANSLATIONS, ...HI_WORKFLOWS } },
    },
    lng: initialLanguage,
    fallbackLng: LANGUAGE.english,
    keySeparator: false,
    nsSeparator: false,
    returnEmptyString: false,
    interpolation: { escapeValue: false },
  })
}

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLanguage
}

export function setAppLanguage(next: Language) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LANGUAGE.storageKey, next)
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next
  }
  void i18n.changeLanguage(next)
}

export function translateText(text: string): string {
  const translated = i18n.t(text, { defaultValue: text })
  if (translated !== text || i18n.resolvedLanguage !== LANGUAGE.hindi) {
    return translated
  }

  for (const [pattern, template] of HI_DYNAMIC_MESSAGES) {
    const field = text.match(pattern)?.[1]
    if (field) {
      return template.replace('{{field}}', i18n.t(field, { defaultValue: field }))
    }
  }

  return text
}

export { i18n }
