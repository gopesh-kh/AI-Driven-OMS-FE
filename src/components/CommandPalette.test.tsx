import { Provider } from 'react-redux'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { makeStore } from '../redux/store'
import { CommandPalette } from './CommandPalette'

afterEach(cleanup)

it('opens with Ctrl+K or Alt+K, shows AI prompts, filters pages, and closes on Escape', () => {
  const onOpenChange = vi.fn()
  const onNavigateTitle = vi.fn()
  const onNavigateHome = vi.fn()
  const store = makeStore()

  const { rerender } = render(
    <Provider store={store}>
      <CommandPalette
        open={false}
        onOpenChange={onOpenChange}
        onNavigateTitle={onNavigateTitle}
        onNavigateHome={onNavigateHome}
        availableTitles={['Catalog', 'Purchase orders', 'Approval queue']}
      />
    </Provider>,
  )

  fireEvent.keyDown(window, { key: 'k', altKey: true })
  expect(onOpenChange).toHaveBeenLastCalledWith(true)

  fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
  expect(onOpenChange).toHaveBeenLastCalledWith(true)

  rerender(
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

  expect(screen.getByText('Try asking AI')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Show low stock at my warehouse' })).toBeTruthy()

  const input = screen.getByPlaceholderText('Search pages, products, orders — or ask AI…')
  fireEvent.change(input, { target: { value: 'approval' } })
  expect(screen.getByText('Approval queue')).toBeTruthy()
  expect(screen.getByText('Ask AI: "approval"')).toBeTruthy()

  fireEvent.keyDown(window, { key: 'Escape' })
  expect(onOpenChange).toHaveBeenLastCalledWith(false)
})
