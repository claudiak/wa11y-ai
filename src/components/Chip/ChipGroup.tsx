import { Children, useId, useLayoutEffect, useRef, type ReactNode } from 'react'

export interface ChipGroupProps {
  /** The visible name of the group, such as "Filter by topic". */
  label: string
  /** FilterChip or RemovableChip elements, each with a key. */
  children: ReactNode
  /** Screen readers hear it when it changes, such as "12 results". */
  message?: string
}

/**
 * Names a set of chips, and tells people what changed. When a chip is removed,
 * focus moves to the next one, or to the label when none are left.
 */
export function ChipGroup({ label, children, message }: ChipGroupProps) {
  const id = useId()
  const labelRef = useRef<HTMLParagraphElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const pressedChip = useRef(-1)
  const chips = Children.toArray(children)

  useLayoutEffect(() => {
    const index = pressedChip.current
    pressedChip.current = -1
    // Focus is only lost when the pressed chip is gone.
    if (index < 0 || document.activeElement !== document.body) return
    const buttons = listRef.current?.querySelectorAll('button')
    const next = buttons?.[Math.min(index, buttons.length - 1)] ?? labelRef.current
    next?.focus()
  }, [chips.length])

  return (
    <div role="group" aria-labelledby={id}>
      <p ref={labelRef} id={id} tabIndex={-1} className="wa11y-chip-group-label">
        {label}
      </p>
      <ul
        role="list"
        ref={listRef}
        className="wa11y-chip-group"
        onClickCapture={(event) => {
          const item = (event.target as Element).closest('li')
          pressedChip.current = Array.from(event.currentTarget.children).indexOf(item!)
        }}
      >
        {chips.map((chip, index) => (
          <li key={(chip as { key?: string }).key ?? index}>{chip}</li>
        ))}
      </ul>
      <p role="status" className="wa11y-chip-group-message">
        {message}
      </p>
    </div>
  )
}
