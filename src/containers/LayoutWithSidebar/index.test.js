import React from 'react'

import { act, render, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ThemeProvider } from '@tetherto/pearpass-lib-ui-theme-provider'

import { LayoutWithSidebar } from './index'

jest.mock('../Sidebar', () => ({
  Sidebar: () => <div data-vault-scroll-target="true">Sidebar</div>
}))

jest.mock('../../context/ModalContext', () => ({
  useModal: () => ({
    isOpen: false
  })
}))

describe('LayoutWithSidebar', () => {
  test('focuses search, scrolls the active pane, and moves between panes', () => {
    const mainScrollBy = jest.fn()

    const { getByTestId } = render(
      <ThemeProvider>
        <LayoutWithSidebar
          mainView={
            <div>
              <input
                data-vault-main-search-input="true"
                data-testid="main-search"
              />
              <div
                data-vault-scroll-target="true"
                data-testid="main-scroll-target"
                ref={(element) => {
                  if (element) {
                    Object.defineProperty(element, 'clientHeight', {
                      configurable: true,
                      value: 200
                    })
                    element.scrollBy = mainScrollBy
                  }
                }}
              />
            </div>
          }
          sideView={<div data-testid="details-content">Details</div>}
        />
      </ThemeProvider>
    )

    const mainPane = getByTestId('vault-pane-main')
    const detailsPane = getByTestId('vault-pane-details')
    const searchInput = getByTestId('main-search')

    fireEvent.keyDown(window, { key: '/' })
    expect(searchInput).toHaveFocus()

    act(() => {
      mainPane.focus()
    })
    fireEvent.keyDown(window, { key: 'd' })
    expect(mainScrollBy).toHaveBeenCalledWith({
      top: 100,
      behavior: 'smooth'
    })

    fireEvent.keyDown(window, { key: 'l' })
    expect(detailsPane).toHaveFocus()

    act(() => {
      searchInput.focus()
    })
    fireEvent.keyDown(searchInput, { key: 'h' })
    expect(searchInput).toHaveFocus()
  })
})
