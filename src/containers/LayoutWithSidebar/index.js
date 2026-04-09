import { useEffect, useRef, useState } from 'react'

import { html } from 'htm/react'

import {
  ContentWrapper,
  LayoutWrapper,
  SideBarWrapper,
  SideViewWrapper
} from './styles'
import { useModal } from '../../context/ModalContext'
import { useVaultKeyboardShortcuts } from '../../hooks/useVaultKeyboardShortcuts'
import { Sidebar } from '../Sidebar'

/**
 * @typedef LayoutWithSidebarProps
 * @property {import('react').ReactNode} mainView
 * @property {import('react').ReactNode} sideView
 */

/**
 * @param {LayoutWithSidebarProps} props
 */

export const LayoutWithSidebar = ({ mainView, sideView }) => {
  const [activePane, setActivePane] = useState('main')
  const { isOpen } = useModal()

  const sidebarPaneRef = useRef(null)
  const mainPaneRef = useRef(null)
  const detailsPaneRef = useRef(null)

  const hasDetailsPane = !!sideView

  useEffect(() => {
    if (!hasDetailsPane && activePane === 'details') {
      setActivePane('main')
    }
  }, [activePane, hasDetailsPane])

  useVaultKeyboardShortcuts({
    activePane,
    setActivePane,
    isModalOpen: isOpen,
    hasDetailsPane,
    sidebarPaneRef,
    mainPaneRef,
    detailsPaneRef
  })

  return html`
    <${LayoutWrapper}>
      <${SideBarWrapper}
        ref=${sidebarPaneRef}
        tabIndex=${-1}
        data-testid="vault-pane-sidebar"
        $isActive=${activePane === 'sidebar'}
        onFocusCapture=${() => setActivePane('sidebar')}
        onMouseDownCapture=${() => setActivePane('sidebar')}
      >
        <${Sidebar} />
      <//>

      <${ContentWrapper}
        ref=${mainPaneRef}
        tabIndex=${-1}
        data-testid="vault-pane-main"
        $isActive=${activePane === 'main'}
        onFocusCapture=${() => setActivePane('main')}
        onMouseDownCapture=${() => setActivePane('main')}
      >
        ${mainView}
      <//>

      ${sideView &&
      html`
        <${SideViewWrapper}
          ref=${detailsPaneRef}
          tabIndex=${-1}
          data-testid="vault-pane-details"
          data-vault-scroll-target="true"
          $isActive=${activePane === 'details'}
          onFocusCapture=${() => setActivePane('details')}
          onMouseDownCapture=${() => setActivePane('details')}
        >
          ${sideView}
        <//>
      `}
    <//>
  `
}
