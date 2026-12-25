import { expect, it } from 'vitest'
import { scopedPath, reportCsv, reportRows } from './reporting'
it('preserves zeros, empty cells and consistent column order', () => {
  expect(
    reportRows([
      { sku: 'A', units: 0 },
      { units: null, sku: 'B' },
    ]),
  ).toEqual([
    ['sku', 'units'],
    ['A', 0],
    ['B', ''],
  ])
})
it('only adds an explicit warehouse when selected', () => {
  expect(scopedPath('report', '', 90)).toBe('report?days=90')
  expect(scopedPath('report', 'x&y', 7)).toBe('report?days=7&warehouseId=x%26y')
})
it('keeps negative numbers numeric and neutralizes formula text', () => {
  expect(reportCsv([{ sku: ' =42', change: -2 }])).toContain('"\' =42","-2"')
  expect(reportCsv([{ sku: 'a"b' }])).toContain('"a""b"')
})
