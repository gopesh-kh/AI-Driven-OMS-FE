import { useTranslation } from 'react-i18next'
import '../i18n'
import { LANGUAGE, type Language } from '../constants/language'
import { setAppLanguage, translateText } from '../i18n'

export function setLanguage(next: Language) {
  setAppLanguage(next)
}

export function useLanguage() {
  const { i18n } = useTranslation()
  const current: Language =
    i18n.resolvedLanguage === LANGUAGE.hindi ? LANGUAGE.hindi : LANGUAGE.english

  return {
    language: current,
    locale: current === LANGUAGE.hindi ? 'hi-IN' : 'en-US',
    t: translateText,
  }
}
