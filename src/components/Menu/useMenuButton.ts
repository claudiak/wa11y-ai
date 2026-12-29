import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent } from 'react'

/** A button that opens a Menu. Used by Split Button and Account Button. */
export function useMenuButton() {
  const [open, setOpen] = useState<'first' | 'last' | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const id = useId()

  function closeAndReturnFocus() {
    setOpen(null)
    buttonRef.current?.focus()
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

  return {
    isOpen: open !== null,
    close: () => setOpen(null),
    closeAndReturnFocus,
    rootProps: {
      ref: rootRef,
      onBlur(event: FocusEvent) {
        if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget)) setOpen(null)
      },
    },
    buttonProps: {
      ref: buttonRef,
      id: `${id}-button`,
      type: 'button',
      'aria-haspopup': 'menu',
      'aria-expanded': open !== null,
      'aria-controls': open ? `${id}-menu` : undefined,
      onClick: () => setOpen(open ? null : 'first'),
      onKeyDown(event: KeyboardEvent) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault()
          setOpen(event.key === 'ArrowDown' ? 'first' : 'last')
        }
      },
    },
    menuProps: {
      id: `${id}-menu`,
      'aria-labelledby': `${id}-button`,
      initialFocus: open ?? 'first',
      onEscape: closeAndReturnFocus,
      onKeyDown(event: KeyboardEvent) {
        // Let the browser move focus first, then close.
        if (event.key === 'Tab') setTimeout(() => setOpen(null))
      },
    },
  } as const
}
