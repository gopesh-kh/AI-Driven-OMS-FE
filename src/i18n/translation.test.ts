import { afterEach, expect, it } from 'vitest'
import { LANGUAGE } from '../constants/language'
import { setAppLanguage, translateText } from './index'

afterEach(() => setAppLanguage(LANGUAGE.english))

it('localizes a workflow status and a dynamic field error without translating user data', () => {
  setAppLanguage(LANGUAGE.hindi)
  expect(translateText('PartiallyReceived')).toBe('कुछ माल मिला')
  expect(translateText('Quantity must be greater than 0.')).toBe('मात्रा में 0 से बड़ी संख्या डालें।')
  expect(translateText('ABC Plant')).toBe('ABC Plant')
})
