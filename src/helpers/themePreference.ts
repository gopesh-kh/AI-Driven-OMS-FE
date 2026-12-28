import { THEME_CONFIG } from '../constants/theme'

export function readDarkMode() {
  return localStorage.getItem(THEME_CONFIG.storageKey) === THEME_CONFIG.darkValue
}

export function storeDarkMode(dark: boolean) {
  localStorage.setItem(
    THEME_CONFIG.storageKey,
    dark ? THEME_CONFIG.darkValue : THEME_CONFIG.lightValue,
  )
}
