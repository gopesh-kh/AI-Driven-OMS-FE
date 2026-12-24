import { it, expect } from 'vitest'
import { actions } from './operations'
it('exposes Inventory workflows', () =>
  expect(actions.filter((action) => action.path.startsWith('inventory')).length).toBe(5))
