import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { LANGUAGE } from '../constants/language'
import { setLanguage } from '../hooks/useLanguage'
import { BrandLogo } from './BrandLogo'
import { LanguageSwitch } from './LanguageSwitch'

afterEach(() => {
  cleanup()
  setLanguage(LANGUAGE.english)
})

it('changes the visible language, document language and stored preference without a reload', () => {
  render(
    <>
      <LanguageSwitch />
      <BrandLogo />
    </>,
  )
  expect(screen.getByText('Inventory')).toBeTruthy()
  fireEvent.change(screen.getByRole('combobox', { name: 'Language' }), {
    target: { value: LANGUAGE.hindi },
  })
  expect(screen.getByText('स्टॉक')).toBeTruthy()
  expect(screen.getByRole('combobox', { name: 'भाषा' })).toBeTruthy()
  expect(document.documentElement.lang).toBe(LANGUAGE.hindi)
  expect(window.localStorage.getItem(LANGUAGE.storageKey)).toBe(LANGUAGE.hindi)
  fireEvent.change(screen.getByRole('combobox', { name: 'भाषा' }), {
    target: { value: LANGUAGE.english },
  })
  expect(screen.getByText('Inventory')).toBeTruthy()
})
