import { render, screen } from '@testing-library/react'
import { it, expect, vi } from 'vitest'
import { StockPreview } from './StockPreview'
vi.mock('../services/api', () => ({
  inventoryApi: {
    useBalancesQuery: () => ({
      currentData: [{ productId: 'p', siteId: 's', onHand: 10, available: 7 }],
    }),
  },
}))
it('computes the variance from physical stock including reserved units', () => {
  const selection = new FormData()
  selection.set('siteId', 's')
  selection.set('productId', 'p')
  selection.set('countedQuantity', '0')
  render(<StockPreview selection={selection} />)
  expect(screen.getByRole('status').textContent).toContain('Variance -10')
})
