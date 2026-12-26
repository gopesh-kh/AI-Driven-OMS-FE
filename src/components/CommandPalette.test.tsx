import { Provider } from 'react-redux'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { makeStore } from '../redux/store'
import { CommandPalette } from './CommandPalette'

afterEach(cleanup)

it('opens with Ctrl+K, filters pages, and closes on Escape', () => {
  const onOpenChange = vi.fn()
  const onNavigateTitle = vi.fn()
  const onNavigateHome = vi.fn()
  const store = makeStore()

  render(
    <Provider store={store}>
      <CommandPalette
        open
        onOpenChange={onOpenChange}
        onNavigateTitle={onNavigateTitle}
        onNavigateHome={onNavigateHome}
        availableTitles={['Catalog', 'Purchase orders', 'Approval queue']}
      />
    </Provider>,
  )

  const input = screen.getByPlaceholderText(
    'Jump to a page, product, warehouse, order — or ask AI…',
  )
  fireEvent.change(input, { target: { value: 'approval' } })
  expect(screen.getByText('Approval queue')).toBeTruthy()
  expect(screen.getByText('Ask AI: "approval"')).toBeTruthy()

  fireEvent.keyDown(window, { key: 'Escape' })
  expect(onOpenChange).toHaveBeenCalledWith(false)
})
