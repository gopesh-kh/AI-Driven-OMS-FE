import { expect, it } from 'vitest'
import { buildPageQuery, extractPaginationMeta } from './api'

it('builds clamped page query strings', () => {
  expect(buildPageQuery()).toBe('?page=1&pageSize=200')
  expect(buildPageQuery({ page: 0, pageSize: -5 })).toBe('?page=1&pageSize=1')
  expect(buildPageQuery({ page: 3, pageSize: 5000 })).toBe('?page=3&pageSize=200')
  expect(buildPageQuery({ page: 2, pageSize: 25 })).toBe('?page=2&pageSize=25')
})

it('extracts pagination metadata from BE response headers', () => {
  const headers = new Headers({
    'X-Total-Count': '51',
    'X-Page': '2',
    'X-Page-Size': '25',
    'X-Total-Pages': '3',
  })
  expect(extractPaginationMeta(headers)).toEqual({
    totalCount: 51,
    page: 2,
    pageSize: 25,
    totalPages: 3,
  })
  expect(extractPaginationMeta(new Headers())).toBeNull()
})
