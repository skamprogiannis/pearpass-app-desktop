import { colors } from '@tetherto/pearpass-lib-ui-theme-provider'
import { html } from 'htm/react'

import {
  SelectedListItemIconContainer,
  ListItemActions,
  ListItemContainer,
  ListItemDate,
  ListItemDescription,
  ListItemInfo,
  ListItemName
} from './styles'
import {
  BrushIcon,
  CheckIcon,
  DeleteIcon,
  LockCircleIcon,
  ShareIcon
} from '../../lib-react-components'

export const ListItem = ({
  itemName,
  itemDateText,
  onClick,
  onFocus,
  onKeyDown,
  onShareClick,
  onEditClick,
  onDeleteClick,
  isActive,
  isSelected,
  itemRef,
  role,
  tabIndex,
  testId,
  editTestId,
  deleteTestId
}) => html`
  <${ListItemContainer}
    ref=${itemRef}
    isSelected=${isSelected}
    $isActive=${isActive}
    onClick=${onClick}
    onFocus=${onFocus}
    onKeyDown=${onKeyDown}
    role=${role}
    tabIndex=${tabIndex}
    data-testid=${testId}
  >
    <${ListItemInfo}>
      ${isSelected
        ? html` <${SelectedListItemIconContainer}>
            <${CheckIcon} size="24" color=${colors.black.mode1} />
          <//>`
        : html`<${LockCircleIcon} size="24" />`}

      <${ListItemDescription}>
        <${ListItemName}>${itemName}<//>
        ${itemDateText && html`<${ListItemDate}> ${itemDateText}<//>`}
      <//>
    <//>

    <${ListItemActions}>
      ${onShareClick &&
      html`
        <span onClick=${onShareClick}>
          <${ShareIcon} />
        </span>
      `}
      ${onEditClick &&
      html`<span data-testid=${editTestId} onClick=${onEditClick}>
        <${BrushIcon}
      /></span>`}
      ${onDeleteClick &&
      html`<span data-testid=${deleteTestId} onClick=${onDeleteClick}
        ><${DeleteIcon}
      /></span>`}
    <//>
  <//>
`
