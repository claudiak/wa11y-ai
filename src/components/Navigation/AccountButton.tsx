import { Avatar, type AvatarProps } from '../Avatar/Avatar'
import { Icon } from '../Icon/Icon'
import { Menu } from '../Menu/Menu'
import { MenuItem } from '../Menu/MenuItem'
import { useMenuButton } from '../Menu/useMenuButton'
import type { SplitButtonItem } from '../SplitButton/SplitButton'

export interface AccountButtonProps extends Pick<AvatarProps, 'name' | 'photo' | 'initials'> {
  /** What the menu offers, such as "Settings" and "Sign out". */
  items: SplitButtonItem[]
  /** The name of the button for screen readers. */
  label?: string
}

/** Opens the account menu. Arrow keys move inside it, and Escape closes it. */
export function AccountButton({ items, label = 'Account menu', ...person }: AccountButtonProps) {
  const menu = useMenuButton()

  return (
    <div {...menu.rootProps} className="wa11y-menu-anchor">
      <button {...menu.buttonProps} className="wa11y-account-button" aria-label={label}>
        <Avatar {...person} size={32} decorative />
        <Icon name="expand-more" size={20} />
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
    </div>
  )
}
