import React from 'react'

import { render, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ThemeProvider } from '@tetherto/pearpass-lib-ui-theme-provider'

import { CardVaultSelect } from './index'

const mockNavigate = jest.fn()
const mockIsVaultProtected = jest.fn(() => Promise.resolve(false))
const mockRefetch = jest.fn(() => Promise.resolve())

jest.mock('@lingui/react', () => ({
  useLingui: () => ({
    i18n: {
      _: (value) => value
    }
  })
}))

jest.mock('@tetherto/pearpass-lib-vault', () => ({
  useVaults: () => ({
    data: [
      { id: 'vault-b', name: 'Beta', createdAt: 2 },
      { id: 'vault-a', name: 'Alpha', createdAt: 1 }
    ]
  }),
  useVault: () => ({
    isVaultProtected: mockIsVaultProtected,
    refetch: mockRefetch
  })
}))

jest.mock('../../../context/RouterContext', () => ({
  useRouter: () => ({
    currentPage: 'welcome',
    navigate: mockNavigate
  })
}))

describe('CardVaultSelect', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
    mockIsVaultProtected.mockClear()
    mockRefetch.mockClear()
  })

  test('supports keyboard navigation with tab reachability and j/k aliases', () => {
    const { getByTestId } = render(
      <ThemeProvider>
        <CardVaultSelect />
      </ThemeProvider>
    )

    const alphaItem = getByTestId('vault-item-Alpha')
    const betaItem = getByTestId('vault-item-Beta')

    expect(alphaItem).toHaveAttribute('tabindex', '0')
    expect(betaItem).toHaveAttribute('tabindex', '-1')

    alphaItem.focus()
    fireEvent.keyDown(alphaItem, { key: 'j' })

    expect(betaItem).toHaveFocus()

    fireEvent.keyDown(betaItem, { key: 'k' })

    expect(alphaItem).toHaveFocus()
  })

  test('opens the focused vault with Enter', async () => {
    const { getByTestId } = render(
      <ThemeProvider>
        <CardVaultSelect />
      </ThemeProvider>
    )

    const alphaItem = getByTestId('vault-item-Alpha')

    alphaItem.focus()
    fireEvent.keyDown(alphaItem, { key: 'Enter' })

    await waitFor(() => {
      expect(mockIsVaultProtected).toHaveBeenCalledWith('vault-a')
      expect(mockRefetch).toHaveBeenCalledWith('vault-a')
      expect(mockNavigate).toHaveBeenCalledWith('vault', { recordType: 'all' })
    })
  })
})
