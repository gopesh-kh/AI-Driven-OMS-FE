import { it, expect } from 'vitest'
import { actions } from './operations'
it('exposes Catalog workflows', () =>
  expect(actions.filter((action) => action.path.startsWith('catalog')).length).toBe(4))
