import { expect, it } from 'vitest'
import { readDarkMode, storeDarkMode } from './themePreference'
it('persists both theme choices', () => {
  storeDarkMode(true)
  expect(readDarkMode()).toBe(true)
  storeDarkMode(false)
  expect(readDarkMode()).toBe(false)
})
