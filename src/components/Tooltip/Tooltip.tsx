import {
  cloneElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactElement,
} from 'react'

type Position = 'top' | 'bottom' | 'left' | 'right'

export interface TooltipProps {
  /** One short sentence. Touch screens have no hover, so never put needed information here. */
  message: string
  title?: string
  /** Where there is room for it. Otherwise it moves to the other side. */
  position?: Position
  /** One control, such as a Button or a Link. Never plain text. IconButton already has a tooltip. */
  children: ReactElement<{ 'aria-label'?: string; 'aria-describedby'?: string }>
}

const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const
/** Leaves the focus ring of the control visible. */
const gap = 6
const margin = 8

function place(bubble: HTMLElement, control: Element, position: Position) {
  const box = control.getBoundingClientRect()
  const { offsetWidth: width, offsetHeight: height } = bubble
  const { clientWidth, clientHeight } = document.documentElement
  const arrow = 8
  const room = {
    top: box.top - height,
    bottom: clientHeight - box.bottom - height,
    left: box.left - width,
    right: clientWidth - box.right - width,
  }
  const needed = gap + arrow
  const order: Position[] = [position, opposite[position], 'top', 'bottom']
  const side = order.find((option) => room[option] >= needed) ?? position
  const middleX = box.left + box.width / 2
  const middleY = box.top + box.height / 2
  const keepIn = (start: number, size: number, limit: number) =>
    Math.max(margin, Math.min(start, limit - size - margin))

  const isVertical = side === 'top' || side === 'bottom'
  const left = isVertical
    ? keepIn(middleX - width / 2, width, clientWidth)
    : side === 'left' ? box.left - width - needed : box.right + needed
  const top = isVertical
    ? side === 'top' ? box.top - height - needed : box.bottom + needed
    : keepIn(middleY - height / 2, height, clientHeight)
  bubble.dataset.side = side
  bubble.style.left = `${left}px`
  bubble.style.top = `${top}px`
  // The arrow keeps pointing at the control when the bubble has to move sideways.
  bubble.style.setProperty('--_arrow', `${isVertical ? middleX - left : middleY - top}px`)
}

/** A short text that names or explains a control. Shows on hover and on keyboard focus. */
export function Tooltip({ message, title, position = 'top', children }: TooltipProps) {
  const id = useId()
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const bubbleRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const hasKeyboardFocus = useRef(false)
  const [open, setOpen] = useState(false)
  // When it repeats the name of the control, screen readers should not hear it twice.
  const isName = !title && children.props['aria-label'] === message

  function change(next: boolean, delay = 0) {
    clearTimeout(timer.current)
    if (delay) timer.current = setTimeout(() => setOpen(next), delay)
    else setOpen(next)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  useLayoutEffect(() => {
    const bubble = bubbleRef.current
    const control = wrapperRef.current?.firstElementChild
    if (!open || !bubble || !control) return
    // A popover is above everything, also dialogs, and is never cut off.
    bubble.showPopover()
    const update = () => place(bubble, control, position)
    update()
    // Escape only hides the tooltip. A second press can close a dialog around it.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
      bubble.hidePopover()
    }
  }, [open, position, message, title])

  const describedBy = [children.props['aria-describedby'], !isName && id].filter(Boolean).join(' ')

  return (
    <span
      ref={wrapperRef}
      className="wa11y-tooltip-control"
      // The bubble is inside, so it stays open while the pointer is over it.
      onPointerEnter={(event: PointerEvent) => {
        if (event.pointerType !== 'touch') change(true, 300)
      }}
      onPointerLeave={() => {
        if (!hasKeyboardFocus.current) change(false, 200)
      }}
      onPointerDown={() => change(false)}
      // Tab, and not focus itself: a dialog that opens and focuses a control shows no tooltip.
      onKeyUp={(event) => {
        if (event.key !== 'Tab') return
        hasKeyboardFocus.current = true
        change(true)
      }}
      onBlur={() => {
        hasKeyboardFocus.current = false
        change(false)
      }}
    >
      {isName ? children : cloneElement(children, { 'aria-describedby': describedBy })}
      <span
        ref={bubbleRef}
        id={id}
        popover="manual"
        role={isName ? undefined : 'tooltip'}
        aria-hidden={isName || undefined}
        className="wa11y-tooltip"
      >
        {title && <span className="wa11y-tooltip-title">{title}</span>}
        <span>{message}</span>
      </span>
    </span>
  )
}
