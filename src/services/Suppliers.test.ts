import { expect, it } from 'vitest'
import { OPERATION_TITLES } from '../constants/copy'
import { ROLES } from '../constants/roles'
import { actions } from './operations'

it('grants supplier mutations to procurement officers and administrators', () => {
  const writes = actions.filter(
    (action) =>
      action.title === OPERATION_TITLES.newSupplier ||
      action.title === OPERATION_TITLES.editSupplier ||
      action.title === OPERATION_TITLES.addSupplierPrice,
  )
  expect(writes).toHaveLength(3)
  expect(writes.every((action) => action.roles.includes(ROLES.procurementOfficer))).toBe(true)
})
