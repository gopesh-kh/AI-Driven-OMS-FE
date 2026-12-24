import { expect, it } from 'vitest'
import { OPERATION_TITLES } from '../constants/copy'
import { actions } from './operations'

it('restricts rule publishing and approval decisions to administrators', () => {
  const adminOnly = actions.filter(
    (action) =>
      action.title === OPERATION_TITLES.publishRule ||
      action.title === OPERATION_TITLES.decideApproval,
  )
  expect(adminOnly).toHaveLength(2)
  expect(adminOnly.every((action) => action.roles.length === 0)).toBe(true)
})
