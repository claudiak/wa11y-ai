import type { ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icon-paths'

export interface MenuItemProps {
  /** The visible label. Start with a verb. */
  children: ReactNode
  leadingIcon?: IconName
  /**
   * Set it on every item when the menu is a choice between options. The chosen
   * one shows a check mark. Leave it out for actions.
   */
  selected?: boolean
  onClick?: () => void
}

/** One action inside a Menu. */
export function MenuItem({ children, leadingIcon, selected, onClick }: MenuItemProps) {
  const isChoice = selected !== undefined

  return (
    <button
      type="button"
      role={isChoice ? 'menuitemradio' : 'menuitem'}
      aria-checked={isChoice ? selected : undefined}
      tabIndex={-1}
      className="wa11y-menu-item"
      onClick={onClick}
    >
      {leadingIcon && <Icon name={leadingIcon} />}
      <span>{children}</span>
      {selected && <Icon name="check" />}
    </button>
  )
}
