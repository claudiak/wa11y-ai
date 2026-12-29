import {
  Fragment,
  useId,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { IconButton } from '../IconButton/IconButton'

export interface DialogProps {
  /** Names the dialog. Say what is being decided, such as "Delete this file?". */
  title: string
  /** Explain what will happen and what the person can do next. */
  description?: string
  open: boolean
  /** Called by Close and Escape. Set `open` to false here. */
  onClose: () => void
  /** A form, list or message. */
  children?: ReactNode
  /** A Button named after the action, such as "Delete file". Never "Yes". */
  primaryButton: ReactNode
  /** A Button with type="secondary", such as "Keep file". Never "No". */
  secondaryButton?: ReactNode
  /** The name of the Close button for screen readers. */
  closeLabel?: string
}

const phone = '(width < 600px)'
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(phone)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/**
 * Interrupts the page for one important decision or short task. Do not open one
 * dialog from another, or use it for simple updates.
 *
 * Built on the native dialog element: the browser moves focus in, keeps the page
 * behind out of reach, and returns focus to the control that opened it.
 */
export function Dialog({
  title,
  description,
  open,
  onClose,
  children,
  primaryButton,
  secondaryButton,
  closeLabel = 'Close dialog',
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  const isPhone = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(phone).matches,
    () => false,
  )

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!open || !dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [open])

  // Phones show the primary button first. The order changes in the page itself,
  // not only in CSS, so Tab always follows what people see.
  const buttons = [
    <Fragment key="secondary">{secondaryButton}</Fragment>,
    <Fragment key="primary">{primaryButton}</Fragment>,
  ]

  return (
    <dialog
      ref={ref}
      className="wa11y-dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
      onCancel={(event) => {
        // Escape. A file field inside can also send "cancel", so check the target.
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        onClose()
      }}
      onClose={(event) => {
        // The browser can close the dialog by itself, so tell the page.
        if (open && event.target === ref.current && !ref.current.open) onClose()
      }}
    >
      {open && (
        <>
          <div className="wa11y-dialog-header">
            <h2 id={`${id}-title`}>{title}</h2>
            <IconButton icon="close" type="ghost" aria-label={closeLabel} onClick={onClose} />
          </div>
          {description && (
            <p id={`${id}-description`} className="wa11y-dialog-description">
              {description}
            </p>
          )}
          {children}
          <div className="wa11y-dialog-actions">{isPhone ? buttons.reverse() : buttons}</div>
        </>
      )}
    </dialog>
  )
}
