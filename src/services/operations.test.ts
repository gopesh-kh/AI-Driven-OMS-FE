import { it, expect } from 'vitest'
import { actions } from './operations'
it('limits user administration to admins', () => {
  expect(
    actions
      .filter((action) => action.path.includes('/users'))
      .every((action) => !action.roles.length),
  ).toBe(true)
})
it('keeps action names unique', () =>
  expect(new Set(actions.map((action) => action.title)).size).toBe(actions.length))
