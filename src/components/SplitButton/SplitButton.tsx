import { useLoading } from '../Button/useLoading'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icon-paths'
import { Menu } from '../Menu/Menu'
import { MenuItem } from '../Menu/MenuItem'
import { useMenuButton } from '../Menu/useMenuButton'

export interface SplitButtonItem {
  label: string
  leadingIcon?: IconName
  /** Set it on every item when the menu is a choice between options. */
  selected?: boolean
  onSelect: () => void
}

export interface SplitButtonProps {
  /** The label of the main action, the one people use most. */
  label: string
  /** The name of the menu button for screen readers, such as "More save options". */
  menuLabel: string
  /** Closely related actions. Never hide a destructive or unrelated action here. */
  items: SplitButtonItem[]
  /** Runs the main action. */
  onClick: () => void
  status?: 'action' | 'user-profile' | 'neutral'
  type?: 'primary' | 'secondary'
  leadingIcon?: IconName
  /** The main action is running. Change the label too, such as "Saving". */
  loading?: boolean
  /** Announced when loading ends, such as "Saved". */
  resultMessage?: string
}

/** Runs one common action, and opens a menu with closely related actions. */
export function SplitButton({
  label,
  menuLabel,
  items,
  onClick,
  status = 'action',
  type = 'primary',
  leadingIcon,
  loading = false,
  resultMessage,
}: SplitButtonProps) {
  const menu = useMenuButton()
  const { announcement, buttonProps } = useLoading({
    loading,
    resultMessage,
    onClick: () => {
      menu.close()
      onClick()
    },
  })
  const firstIcon = loading ? 'spinner' : leadingIcon

  return (
    <div {...menu.rootProps} className="wa11y-split-button wa11y-menu-anchor">
      <button
        {...buttonProps}
        type="button"
        className="wa11y-button"
        data-status={status}
        data-type={type}
      >
        {firstIcon && <Icon name={firstIcon} />}
        <span>{label}</span>
      </button>
      <button
        {...menu.buttonProps}
        className="wa11y-button wa11y-icon-button"
        data-status={status}
        data-type={type}
        aria-label={menuLabel}
      >
        <Icon name="expand-more" />
      </button>
      {menu.isOpen && (
        <Menu {...menu.menuProps}>
          {items.map(({ label: itemLabel, onSelect, ...item }) => (
            <MenuItem
              key={itemLabel}
              {...item}
              onClick={() => {
                menu.closeAndReturnFocus()
                onSelect()
              }}
            >
              {itemLabel}
            </MenuItem>
          ))}
        </Menu>
      )}
      <span role="status" className="wa11y-visually-hidden">
        {announcement}
      </span>
    </div>
  )
}
