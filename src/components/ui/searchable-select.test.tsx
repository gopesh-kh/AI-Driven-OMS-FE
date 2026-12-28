import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { SearchableSelect } from './searchable-select'

afterEach(cleanup)

it('filters options inside the dropdown, selects into hidden FormData input, and clears', () => {
  const onChange = vi.fn()
  const options: Array<[string, string]> = [
    ['so-1', 'SO-111111 · Acme Corp · Laptop'],
    ['so-2', 'SO-222222 · Northwind · Mouse'],
  ]

  const { container } = render(
    <SearchableSelect
      name="id"
      options={options}
      placeholder="Select…"
      searchPlaceholder="Search records…"
      onChange={onChange}
    />,
  )

  fireEvent.click(screen.getByRole('combobox'))
  fireEvent.change(screen.getByPlaceholderText('Search records…'), {
    target: { value: 'northwind' },
  })
  expect(screen.queryByText('SO-111111 · Acme Corp · Laptop')).toBeNull()
  fireEvent.click(screen.getByRole('option', { name: 'SO-222222 · Northwind · Mouse' }))

  expect(onChange).toHaveBeenCalledWith('so-2')
  const hidden = container.querySelector('input[type="hidden"][name="id"]') as HTMLInputElement
  expect(hidden.value).toBe('so-2')

  fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }))
  expect(hidden.value).toBe('')
})
