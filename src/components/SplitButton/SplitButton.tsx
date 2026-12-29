import { useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent } from 'react'
import { useLoading } from '../Button/useLoading'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icon-paths'
import { Menu } from '../Menu/Menu'
import { MenuItem } from '../Menu/MenuItem'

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
  const [open, setOpen] = useState<'first' | 'last' | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const id = useId()
  const { announcement, buttonProps } = useLoading({
    loading,
    resultMessage,
    onClick: () => {
      setOpen(null)
      onClick()
    },
  })
  const firstIcon = loading ? 'spinner' : leadingIcon

  function closeAndReturnFocus() {
    setOpen(null)
    menuButtonRef.current?.focus()
  }

  // Keep the menu on screen.
  useLayoutEffect(() => {
    const root = rootRef.current
    const menu = root?.querySelector<HTMLElement>('[role="menu"]')
    if (!open || !root || !menu) return
    const page = document.documentElement
    const button = root.getBoundingClientRect()
    const box = menu.getBoundingClientRect()
    const overflowsSide = box.right > page.clientWidth || box.left < 0
    const roomBelow = page.clientHeight - button.bottom
    if (overflowsSide) menu.dataset.align = 'end'
    if (box.bottom > page.clientHeight && button.top > roomBelow) menu.dataset.side = 'top'
  }, [open])

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  function closeWhenFocusLeaves(event: FocusEvent) {
    if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget)) setOpen(null)
  }

  return (
    <div ref={rootRef} className="wa11y-split-button" onBlur={closeWhenFocusLeaves}>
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
        ref={menuButtonRef}
        id={`${id}-button`}
        type="button"
        className="wa11y-button wa11y-icon-button"
        data-status={status}
        data-type={type}
        aria-label={menuLabel}
        aria-haspopup="menu"
        aria-expanded={open !== null}
        aria-controls={open ? `${id}-menu` : undefined}
        onClick={() => setOpen(open ? null : 'first')}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(event.key === 'ArrowDown' ? 'first' : 'last')
          }
        }}
      >
        <Icon name="expand-more" />
      </button>
      {open && (
        <Menu
          id={`${id}-menu`}
          aria-labelledby={`${id}-button`}
          initialFocus={open}
          onEscape={closeAndReturnFocus}
          onKeyDown={(event) => {
            // Let the browser move focus first, then close.
            if (event.key === 'Tab') setTimeout(() => setOpen(null))
          }}
        >
          {items.map(({ label: itemLabel, onSelect, ...item }) => (
            <MenuItem
              key={itemLabel}
              {...item}
              onClick={() => {
                closeAndReturnFocus()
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
