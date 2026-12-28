import { expect, it } from 'vitest'
import { API_PATHS, API_TAGS } from '../constants/api'
import { resolveInvalidatedTags } from './api'

it('invalidates the exact RTK Query cache tags for every mutation path', () => {
  expect(resolveInvalidatedTags(API_PATHS.administrationSites)).toEqual([API_TAGS.sites])
  expect(resolveInvalidatedTags(API_PATHS.administrationUsers)).toEqual([API_TAGS.users])
  expect(resolveInvalidatedTags(API_PATHS.catalog)).toEqual([API_TAGS.catalog])
  expect(resolveInvalidatedTags(API_PATHS.inventoryOpening)).toEqual([API_TAGS.balances])
  expect(resolveInvalidatedTags(API_PATHS.suppliers)).toEqual([API_TAGS.suppliers])
  expect(resolveInvalidatedTags(API_PATHS.customers)).toEqual([API_TAGS.customers])
  expect(resolveInvalidatedTags(API_PATHS.purchaseOrders)).toEqual([
    API_TAGS.purchaseOrders,
    API_TAGS.balances,
  ])
  expect(resolveInvalidatedTags(API_PATHS.orders)).toEqual([API_TAGS.orders, API_TAGS.balances])
  expect(resolveInvalidatedTags(API_PATHS.transfers)).toEqual([
    API_TAGS.transfers,
    API_TAGS.balances,
  ])
  expect(resolveInvalidatedTags(API_PATHS.counts)).toEqual([API_TAGS.counts, API_TAGS.balances])
  expect(resolveInvalidatedTags(API_PATHS.adjustment)).toEqual([API_TAGS.counts, API_TAGS.balances])
  expect(resolveInvalidatedTags(API_PATHS.rules)).toEqual([API_TAGS.approvals])
  expect(resolveInvalidatedTags('unknown/path')).toEqual([])
})
