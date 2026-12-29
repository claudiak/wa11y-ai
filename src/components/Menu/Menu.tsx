import { useEffect, useRef, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react'

export interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  /** The id of the button that opened the menu. It names the menu. */
  'aria-labelledby': string
  /** MenuItem elements. */
  children: ReactNode
  /** Which item gets focus when the menu opens. */
  initialFocus?: 'first' | 'last'
  /** Called on Escape. Close the menu and move focus back to the button. */
  onEscape: () => void
}

const getItems = (menu: HTMLElement) =>
  Array.from(menu.querySelectorAll<HTMLElement>('[role^="menuitem"]'))

/**
 * A list of actions opened by a button. Show it only while it is open: focus
 * moves to an item as soon as it appears. Arrow keys, Home and End move focus.
 */
export function Menu({
  children,
  initialFocus = 'first',
  onEscape,
  onKeyDown,
  className = '',
  ...rest
}: MenuProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current) getItems(ref.current).at(initialFocus === 'first' ? 0 : -1)?.focus()
  }, [initialFocus])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    const items = getItems(event.currentTarget)
    const current = items.indexOf(document.activeElement as HTMLElement)
    const targets: Record<string, number> = {
      ArrowDown: (current + 1) % items.length,
      ArrowUp: current <= 0 ? items.length - 1 : current - 1,
      Home: 0,
      End: items.length - 1,
    }

    if (event.key in targets) {
      event.preventDefault()
      items[targets[event.key]]?.focus()
    } else if (event.key === 'Escape') {
      // Only the menu closes, not a dialog around it.
      event.preventDefault()
      event.stopPropagation()
      onEscape()
    } else if (event.key === 'Enter' && event.repeat) {
      // Holding Enter on the button must not also choose the first item.
      event.preventDefault()
    }
  }

  return (
    <div
      {...rest}
      ref={ref}
      role="menu"
      className={`wa11y-menu ${className}`.trim()}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  )
}
