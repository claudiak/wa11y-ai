import { useRef, type ReactNode } from 'react'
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
}: AlertProps) {
  const ref = useRef<HTMLDivElement>(null)
  const isUrgent = status === 'warning' || status === 'destructive'

  function close() {
    const nearby = ref.current && findNearby(ref.current)
    onClose?.()
    // After the button is gone, unless the page has already moved focus itself.
    requestAnimationFrame(() => {
      if (!document.activeElement || document.activeElement === document.body) nearby?.focus()
    })
  }

  return (
    <div ref={ref} className={open ? 'wa11y-alert' : undefined} data-status={status}>
      {open && <Icon name={icons[status]} />}
      <div className={open ? 'wa11y-alert-content' : undefined}>
        {/* Urgent news interrupts. The rest waits for a pause. */}
        <div role={isUrgent ? 'alert' : 'status'}>
          {open && (
            <>
              <p className="wa11y-alert-title">{title}</p>
              {description && <p className="wa11y-alert-description">{description}</p>}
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
