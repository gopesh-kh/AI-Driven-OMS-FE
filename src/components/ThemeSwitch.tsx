import { useLanguage } from '../hooks/useLanguage'
import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from './ui/button'
import { readDarkMode, storeDarkMode } from '../helpers/themePreference'
import { COPY } from '../constants/copy'
import { THEME_CONFIG } from '../constants/theme'

export function ThemeSwitch() {
  const { t } = useLanguage()
  const [dark, setDark] = useState(readDarkMode)

  useEffect(() => {
    document.documentElement.classList.toggle(THEME_CONFIG.darkClass, dark)
    storeDarkMode(dark)
  }, [dark])

  return (
    <Button variant="outline" size="sm" onClick={() => setDark((previous) => !previous)}>
      {dark ? (
        <Sun className="size-3.5" aria-hidden="true" />
      ) : (
        <Moon className="size-3.5" aria-hidden="true" />
      )}
      <span>{t(dark ? COPY.light : COPY.dark)}</span>
    </Button>
  )
}
