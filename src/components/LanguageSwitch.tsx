import { LANGUAGE } from '../constants/language'
import { setLanguage, useLanguage } from '../hooks/useLanguage'

export function LanguageSwitch() {
  const { language, t } = useLanguage()

  return (
    <select
      aria-label={t(LANGUAGE.label)}
      className="h-8 max-w-24 rounded-md border bg-background px-2 text-sm"
      value={language}
      onChange={(event) =>
        setLanguage(event.target.value === LANGUAGE.hindi ? LANGUAGE.hindi : LANGUAGE.english)
      }
    >
      <option value={LANGUAGE.english} lang={LANGUAGE.english}>
        {LANGUAGE.englishLabel}
      </option>
      <option value={LANGUAGE.hindi} lang={LANGUAGE.hindi}>
        {LANGUAGE.hindiLabel}
      </option>
    </select>
  )
}
