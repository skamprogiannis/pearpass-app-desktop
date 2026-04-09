import { useEffect } from 'react'

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])

const isEditableTarget = (target) => {
  if (!(target instanceof HTMLElement)) return false

  return (
    EDITABLE_TAGS.has(target.tagName) ||
    target.isContentEditable ||
    !!target.closest('[contenteditable="true"]')
  )
}

const getPaneElement = (paneId, paneRefs) => paneRefs[paneId]?.current ?? null

const getScrollTarget = (paneId, paneRefs) => {
  const paneElement = getPaneElement(paneId, paneRefs)

  if (!(paneElement instanceof HTMLElement)) return null

  const scrollTarget = paneElement.querySelector(
    '[data-vault-scroll-target="true"]'
  )

  return scrollTarget instanceof HTMLElement ? scrollTarget : paneElement
}

const focusPane = (paneId, paneRefs) => {
  const paneElement = getPaneElement(paneId, paneRefs)

  if (!(paneElement instanceof HTMLElement)) return

  paneElement.focus()
}

const focusMainSearch = (mainPaneRef) => {
  const searchInput = mainPaneRef.current?.querySelector(
    '[data-vault-main-search-input="true"]'
  )

  if (!(searchInput instanceof HTMLInputElement)) return false

  searchInput.focus()
  searchInput.select()

  return true
}

export const useVaultKeyboardShortcuts = ({
  activePane,
  setActivePane,
  isModalOpen,
  hasDetailsPane,
  sidebarPaneRef,
  mainPaneRef,
  detailsPaneRef
}) => {
  useEffect(() => {
    const paneRefs = {
      sidebar: sidebarPaneRef,
      main: mainPaneRef,
      details: detailsPaneRef
    }

    const visiblePanes = hasDetailsPane
      ? ['sidebar', 'main', 'details']
      : ['sidebar', 'main']

    const handleKeyDown = (event) => {
      if (event.defaultPrevented || isModalOpen) return
      if (event.metaKey || event.ctrlKey || event.altKey) return

      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key

      if (key === '/') {
        if (isEditableTarget(event.target)) return

        event.preventDefault()
        setActivePane('main')
        focusMainSearch(mainPaneRef)
        return
      }

      if (isEditableTarget(event.target)) return

      if (key === 'h' || key === 'l') {
        const currentIndex = Math.max(0, visiblePanes.indexOf(activePane))
        const nextIndex =
          key === 'h'
            ? Math.max(0, currentIndex - 1)
            : Math.min(visiblePanes.length - 1, currentIndex + 1)
        const nextPane = visiblePanes[nextIndex]

        if (!nextPane || nextPane === activePane) return

        event.preventDefault()
        setActivePane(nextPane)
        focusPane(nextPane, paneRefs)
        return
      }

      if (!['u', 'd', 'f', 'b', 'PageUp', 'PageDown'].includes(key)) return

      const scrollTarget = getScrollTarget(activePane, paneRefs)

      if (!(scrollTarget instanceof HTMLElement)) return

      const pageHeight = scrollTarget.clientHeight

      if (!pageHeight) return

      const distance =
        (key === 'u' || key === 'd' ? pageHeight / 2 : pageHeight) *
        (key === 'u' || key === 'b' || key === 'PageUp' ? -1 : 1)

      event.preventDefault()
      scrollTarget.scrollBy({
        top: distance,
        behavior: 'smooth'
      })
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [
    activePane,
    detailsPaneRef,
    hasDetailsPane,
    isModalOpen,
    mainPaneRef,
    setActivePane,
    sidebarPaneRef
  ])
}
