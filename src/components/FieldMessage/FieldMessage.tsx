import type { ReactNode } from 'react'
import { Icon } from '../Icon/Icon'

interface FieldMessageProps {
  /** The field points to this id with aria-describedby. */
  id?: string
  status?: 'error' | 'success'
  children: ReactNode
}

/** Helper, error or success text for form fields. Used inside the field components. */
export function FieldMessage({ id, status, children }: FieldMessageProps) {
  return (
    <p id={id} className="wa11y-field-message" data-status={status}>
      {status && <Icon name={status === 'error' ? 'error' : 'check-circle'} size={20} />}
      <span>{children}</span>
    </p>
  )
}
