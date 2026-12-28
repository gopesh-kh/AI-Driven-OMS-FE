import { expect, it } from 'vitest'
import { buildPageQuery, extractPaginationMeta } from '../services/api'
import { validateOperationFields } from './validation'

it.each([NaN, Infinity, 0.25])('normalizes invalid page %s', (value) => {
  expect(buildPageQuery({ page: value, pageSize: value })).toBe('?page=1&pageSize=200')
})
it.each(['-1', '1.5', '', 'NaN'])('ignores malformed header %s', (value) => {
  expect(
    extractPaginationMeta(
      new Headers({
        'x-total-count': '1',
        'x-total-pages': '1',
        'x-page': value,
        'x-page-size': '1',
      }),
    ),
  ).toBeNull()
})
it.each([
  ['quantity', '0'],
  ['quantity', '1.5'],
  ['quantity', '2147483648'],
  ['leadTimeDays', '366'],
  ['maximum', '-1'],
  ['price', 'Infinity'],
])('rejects %s = %s', (key, value) => {
  const form = new FormData()
  form.set(key, value)
  expect(validateOperationFields({ [key]: 'number' }, form)[key]).toBeTruthy()
})
it.each(['email', 'contactEmail'])('validates %s on business forms', (key) => {
  const form = new FormData()
  form.set(key, 'broken')
  expect(validateOperationFields({ [key]: 'text' }, form)[key]).toBeTruthy()
})
it('rejects transfers to the same site', () => {
  const form = new FormData()
  for (const key of ['sourceSiteId', 'destinationSiteId']) {
    form.set(key, '10000000-0000-0000-0000-000000000001')
  }
  expect(
    validateOperationFields({ sourceSiteId: 'site', destinationSiteId: 'site' }, form)
      .destinationSiteId,
  ).toBeTruthy()
})
