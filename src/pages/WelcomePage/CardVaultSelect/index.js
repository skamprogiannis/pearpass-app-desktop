import {
  createElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'

import { useLingui } from '@lingui/react'
import { colors } from '@tetherto/pearpass-lib-ui-theme-provider'
import { useVault, useVaults } from '@tetherto/pearpass-lib-vault'
import { html } from 'htm/react'

import {
  ButtonWrapper,
  CardContainer,
  CardNoVaultsText,
  CardTitle,
  ImportContainer,
  ImportText,
  Title,
  VaultsContainer
} from './styles'
import { ListItem } from '../../../components/ListItem'
import { useRouter } from '../../../context/RouterContext'
import {
  ButtonPrimary,
  ButtonSecondary,
  CommonFileIcon
} from '../../../lib-react-components'
import { sortByName } from '../../../utils/sortByName'
import { vaultCreatedFormat } from '../../../utils/vaultCreated'

export const CardVaultSelect = () => {
  const { i18n } = useLingui()
  const { currentPage, navigate } = useRouter()
  const [activeIndex, setActiveIndex] = useState(0)
  const itemRefs = useRef([])

  const { data } = useVaults()

  const { isVaultProtected, refetch: refetchVault } = useVault()

  const handleLoadVault = () => {
    navigate(currentPage, { state: 'loadVault' })
  }

  const handleSelectVault = useCallback(
    async (vaultId) => {
      const isProtected = await isVaultProtected(vaultId)

      if (isProtected) {
        navigate(currentPage, { state: 'vaultPassword', vaultId: vaultId })

        return
      }

      await refetchVault(vaultId)

      navigate('vault', { recordType: 'all' })
    },
    [currentPage, isVaultProtected, navigate, refetchVault]
  )

  const handleCreateNewVault = () => {
    navigate(currentPage, { state: 'newVaultCredentials' })
  }

  const handleUploadBackupFile = () => {
    navigate(currentPage, { state: 'uploadBackupFile' })
  }

  const sortedVaults = useMemo(() => sortByName(data ?? []), [data])

  const hasVaults = sortedVaults.length > 0

  useEffect(() => {
    setActiveIndex((currentIndex) =>
      hasVaults ? Math.min(currentIndex, sortedVaults.length - 1) : 0
    )
    itemRefs.current = itemRefs.current.slice(0, sortedVaults.length)
  }, [hasVaults, sortedVaults.length])

  const focusVaultAtIndex = useCallback(
    (index) => {
      if (!sortedVaults.length) return

      const nextIndex = Math.min(Math.max(index, 0), sortedVaults.length - 1)

      setActiveIndex(nextIndex)
      itemRefs.current[nextIndex]?.focus()
    },
    [sortedVaults.length]
  )

  const handleVaultKeyDown = useCallback(
    (event, index, vaultId) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key

      if (key === 'ArrowDown' || key === 'j') {
        event.preventDefault()
        focusVaultAtIndex(index + 1)
        return
      }

      if (key === 'ArrowUp' || key === 'k') {
        event.preventDefault()
        focusVaultAtIndex(index - 1)
        return
      }

      if (key === 'Enter' || key === ' ' || key === 'Spacebar') {
        event.preventDefault()
        void handleSelectVault(vaultId)
      }
    },
    [focusVaultAtIndex, handleSelectVault]
  )

  const vaultList = hasVaults
    ? createElement(
        VaultsContainer,
        null,
        ...sortedVaults.map((vault, index) =>
          createElement(ListItem, {
            key: vault.id,
            itemRef: (element) => {
              itemRefs.current[index] = element
            },
            isActive: index === activeIndex,
            onClick: () => {
              setActiveIndex(index)
              void handleSelectVault(vault.id)
            },
            onFocus: () => setActiveIndex(index),
            onKeyDown: (event) => handleVaultKeyDown(event, index, vault.id),
            role: 'button',
            tabIndex: index === activeIndex ? 0 : -1,
            itemName: vault.name,
            itemDateText: vaultCreatedFormat(vault.createdAt),
            testId: `vault-item-${vault.name}`
          })
        )
      )
    : html`<${CardNoVaultsText}>
        ${i18n._(
          'Start fresh with a new vault or import an existing one to continue.'
        )}
      <//>`

  return html`
    <${CardContainer}>
      <${CardTitle}>
        <${Title} data-testid="vault-title">
          ${data?.length > 0
            ? i18n._('Open an existing vault or create a new one.')
            : i18n._('Set up your vault')}
        <//>
      <//>

      ${vaultList}

      <${ButtonWrapper}>
        <${ButtonPrimary}
          testId="vault-create-button"
          onClick=${handleCreateNewVault}
        >
          ${i18n._('Create a new vault')}
        <//>

        <${ButtonSecondary}
          testId="vault-load-button"
          onClick=${handleLoadVault}
        >
          ${i18n._('Import existing vault')}
        <//>
      <//>

      <!-- Will be visible when the feature is added-->
      <!-- ${!hasVaults &&
      html`
        <${ImportContainer}>
          ${i18n._('Or')}
          <${CommonFileIcon} size="21" color=${colors.primary400.mode1} />
          <${ImportText} onClick=${handleUploadBackupFile}>
            ${i18n._('import from a backup file')}
          <//>
        <//>
      `} -->
    <//>
  `
}
