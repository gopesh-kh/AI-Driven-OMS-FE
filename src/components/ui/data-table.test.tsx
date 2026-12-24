import { fireEvent, render, screen } from '@testing-library/react'
import { type ColumnDef } from '@tanstack/react-table'
import { expect, it } from 'vitest'
import { DataTable } from './data-table'

interface SampleRow extends Record<string, unknown> {
  name: string
  quantity: number
}

const columns: ColumnDef<SampleRow, unknown>[] = [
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
