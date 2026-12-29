import { useId, type InputHTMLAttributes, type Ref } from 'react'
import { FieldMessage } from '../FieldMessage/FieldMessage'
import { Icon } from '../Icon/Icon'
import { IconButton } from '../IconButton/IconButton'
import type { IconName } from '../Icon/icon-paths'

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'autoComplete' | 'disabled' | 'aria-disabled' | 'aria-invalid' | 'aria-describedby'
>

export interface TextFieldProps extends NativeProps {
  /** Always visible. Never use the placeholder as a label. */
  label: string
  /** Extra help, always visible under the field. */
  helperText?: string
  /**
   * Say what is wrong and how to fix it, such as "Error: add the part after the @".
   * Show it after the person has finished typing, not before.
   */
  error?: string
  /** Shows "(required)". Put noValidate on the form, so your own errors show. */
  required?: boolean
  /** People can reach, read and copy the text, but not change it. */
  readOnly?: boolean
  leadingIcon?: IconName
  /**
   * For search. Adds an x inside the field while it has text. Empty your `value` here.
   * Focus goes back to the field by itself. Also announce the new number of results.
   */
  onClear?: () => void
  /** The name of the x. */
  clearLabel?: string
  /** The id of more text to read with the field, such as a Requirements list. */
  describedBy?: string
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url'
  /** Lets browsers fill in personal details, such as "email" or "given-name". */
  autoComplete?: string
  /** The input element, for example to move focus to the first error. */
  ref?: Ref<HTMLInputElement>
}

/** Collects one line of text. */
export function TextField({
  label,
  helperText,
  error,
  required,
  readOnly,
  leadingIcon,
  onClear,
  clearLabel = 'Clear search',
  describedBy: extraId,
  type = 'text',
  id,
  className = '',
  ...rest
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const helperId = `${inputId}-helper`
  const describedBy = [error && errorId, helperText && helperId, extraId]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={`wa11y-text-field ${className}`.trim()}>
      {/* The input already tells screen readers it is required or read only. */}
      <label htmlFor={inputId}>
        {label}
        {required && <span className="wa11y-field-hint" aria-hidden="true"> (required)</span>}
        {readOnly && <span className="wa11y-field-hint" aria-hidden="true"> (read only)</span>}
      </label>
      <div className="wa11y-text-field-control" data-clear={onClear ? true : undefined}>
        {leadingIcon && <Icon name={leadingIcon} />}
        <input
          {...rest}
          id={inputId}
          type={type}
          required={required}
          readOnly={readOnly}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
        />
        {onClear && rest.value && (
          <span className="wa11y-text-field-clear">
            <IconButton
              icon="close"
              type="ghost"
              aria-label={clearLabel}
              onClick={(event) => {
                // The x goes away, so focus moves first.
                const control = event.currentTarget.closest('.wa11y-text-field-control')
                control?.querySelector('input')?.focus()
                onClear()
              }}
            />
          </span>
        )}
      </div>
      {error && <FieldMessage id={errorId} status="error">{error}</FieldMessage>}
      {helperText && <FieldMessage id={helperId}>{helperText}</FieldMessage>}
    </div>
  )
}
