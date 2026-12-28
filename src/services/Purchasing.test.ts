import { expect, it } from 'vitest'
import { OPERATION_TITLES } from '../constants/copy'
import { actions } from './operations'

it('restricts purchase order approval to administrators', () => {
  const approve = actions.find((action) => action.title === OPERATION_TITLES.approvePurchaseOrder)
  expect(approve).toBeDefined()
  expect(approve?.roles).toHaveLength(0)
})
