import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import { IconButton } from '../IconButton/IconButton'

export interface AlertProps {
  /** Start with the news, such as "Your changes are saved". */
  title: string
  /** Say what happened and what to do next. */
  description?: string
  status?: 'info' | 'success' | 'warning' | 'destructive' | 'neutral'
  /** One standalone Link, or a Button. */
  action?: ReactNode
  /** Shows the Close button. Set `open` to false here. An alert never closes on its own. */
  onClose?: () => void
  /**
   * Keep the alert in the page and change this, so screen readers hear it when
   * it appears.
   */
  open?: boolean
  /** The name of the Close button. The title is added to it. */
  closeLabel?: string
  /**
   * Only for a message about a whole form, such as sign in details that do not match.
   * Add 1 each time people send the form, and focus moves to the alert. The next Tab
   * goes to the first field after it.
   */
  sendCount?: number
}

const icons = {
  info: 'info',
  success: 'check-circle',
  warning: 'warning',
  destructive: 'error',
  neutral: 'info',
} as const

const focusable =
  'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])'

/** The first control after the alert, or the last one before it. */
function findNearby(alert: Element) {
  const area = alert.closest('dialog') ?? document
  const controls = [...area.querySelectorAll<HTMLElement>(focusable)].filter(
    (control) => !alert.contains(control) && control.getClientRects().length > 0,
  )
  const isAfter = (control: Element) =>
    alert.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING
  return controls.find(isAfter) ?? controls.at(-1)
}

/**
 * Tells people about something important on the page, without stopping them.
 * Show one at a time. For field errors, use ErrorSummary and the message on the field.
 */
export function Alert({
  title,
  description,
  status = 'info',
  action,
  onClose,
  open = true,
  closeLabel = 'Close',
  sendCount,
}: AlertProps) {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const getsFocus = open && sendCount !== undefined
  const isUrgent = status === 'warning' || status === 'destructive'

  useEffect(() => {
    if (getsFocus) ref.current?.focus()
  }, [getsFocus, sendCount])

  function close() {
    const nearby = ref.current && findNearby(ref.current)
    onClose?.()
    // After the button is gone, unless the page has already moved focus itself.
    requestAnimationFrame(() => {
      if (!document.activeElement || document.activeElement === document.body) nearby?.focus()
    })
  }

  return (
    <div
      ref={ref}
      // Hidden like this, the empty alert leaves no gap in a layout.
      className={open ? 'wa11y-alert' : 'wa11y-visually-hidden'}
      data-status={status}
      role={getsFocus ? 'group' : undefined}
      aria-labelledby={getsFocus ? `${id}-title` : undefined}
      aria-describedby={getsFocus && description ? `${id}-description` : undefined}
      tabIndex={getsFocus ? -1 : undefined}
    >
      {open && <Icon name={icons[status]} />}
      <div className={open ? 'wa11y-alert-content' : undefined}>
        {/* Urgent news interrupts. The rest waits for a pause. Focus already reads it, so not twice. */}
        <div role={sendCount !== undefined ? undefined : isUrgent ? 'alert' : 'status'}>
          {open && (
            <>
              <p id={`${id}-title`} className="wa11y-alert-title">{title}</p>
              {description && (
                <p id={`${id}-description`} className="wa11y-alert-description">{description}</p>
              )}
            </>
          )}
        </div>
        {open && action}
      </div>
      {open && onClose && (
        <IconButton icon="close" type="ghost" aria-label={`${closeLabel}: ${title}`} onClick={close} />
      )}
    </div>
  )
}
