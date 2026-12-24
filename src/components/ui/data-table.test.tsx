import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { DataTable, type DataTableColumnDef } from './data-table'

afterEach(cleanup)

interface SampleRow extends Record<string, unknown> {
  name: string
  quantity: number
}

const columns: DataTableColumnDef<SampleRow>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'quantity', header: 'Quantity' },
]

it('filters and paginates rows using TanStack Table', () => {
  const rows: SampleRow[] = Array.from({ length: 12 }, (_, index) => ({
    name: `Product ${index + 1}`,
    quantity: index + 1,
  }))

  render(<DataTable data={rows} columns={columns} defaultPageSize={10} />)
  expect(screen.getByText('Page 1 of 2')).toBeTruthy()

  fireEvent.change(screen.getByPlaceholderText('Search records…'), {
    target: { value: 'Product 12' },
  })
  expect(screen.getByText('1 record')).toBeTruthy()
  expect(screen.getByText('Product 12')).toBeTruthy()
})

it('searches resolved accessorFn display names case-insensitively', () => {
  const siteNames = new Map([
    ['site-1', 'WH North'],
    ['site-2', 'WH South'],
  ])
  const rows = [
    { siteId: 'site-1', qty: 5 },
    { siteId: 'site-2', qty: 8 },
  ]
  const resolvedColumns: DataTableColumnDef<Record<string, unknown>>[] = [
    {
      id: 'siteId',
      accessorFn: (row) => siteNames.get(String(row.siteId)) ?? String(row.siteId),
      header: 'Warehouse',
    },
    { accessorKey: 'qty', header: 'Qty' },
  ]

  render(<DataTable data={rows} columns={resolvedColumns} />)
  fireEvent.change(screen.getByPlaceholderText('Search records…'), {
    target: { value: 'north' },
  })
  expect(screen.getByText('1 record')).toBeTruthy()
  expect(screen.getByText('WH North')).toBeTruthy()
})
