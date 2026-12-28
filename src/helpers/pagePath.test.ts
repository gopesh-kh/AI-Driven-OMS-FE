import { expect, it } from 'vitest'
import { pagePath } from './pagePath'

it('adds pagination without dropping existing filters or duplicating paging parameters', () => {
  const path = pagePath('audit?entity=Site&action=Create&page=3', 14, 25)
  const url = new URL(path, 'http://inventory.test')
  expect(url.pathname).toBe('/audit')
  expect(url.searchParams.get('entity')).toBe('Site')
  expect(url.searchParams.get('action')).toBe('Create')
  expect(url.searchParams.getAll('page')).toEqual(['14'])
  expect(url.searchParams.get('pageSize')).toBe('25')
})

it('encodes the existing filter value without changing its meaning', () => {
  expect(pagePath('audit?action=Stock%20Count', 1, 10)).toBe(
    'audit?action=Stock+Count&page=1&pageSize=10',
  )
})
