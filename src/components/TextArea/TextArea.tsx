import { useEffect, useId, useState, type Ref, type TextareaHTMLAttributes } from 'react'
import { FieldMessage } from '../FieldMessage/FieldMessage'

type NativeProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  | 'value'
  | 'defaultValue'
  | 'disabled'
  | 'aria-disabled'
  | 'aria-invalid'
  | 'aria-describedby'
  | 'autoComplete'
>

export interface TextAreaProps extends NativeProps {
  /** Always visible. Never use the placeholder as a label. */
  label: string
  value?: string
  defaultValue?: string
  /** Extra help, always visible under the field. */
  helperText?: string
  /** Say what is wrong and how to fix it, such as "Error: remove 11 characters". */
  error?: string
  /**
   * Shows how much was typed. People can go past the limit, so no text is lost:
   * when they send the form, show an error that says how much to remove.
   */
  maxLength?: number
  /** The words of the character count. */
  countText?: (count: number, limit: number) => string
  /** Shows "(required)". Put noValidate on the form, so your own errors show. */
  required?: boolean
  /** People can reach, read and copy the text, but not change it. */
  readOnly?: boolean
  /** The textarea element, for example to move focus to the first error. */
  ref?: Ref<HTMLTextAreaElement>
}

/** Collects more than one line of text. For one line, use TextField. */
export function TextArea({
  label,
  value,
  defaultValue = '',
  helperText,
  error,
  maxLength,
  countText = (count, limit) => `${count} of ${limit} characters`,
  required,
  readOnly,
  id,
  className = '',
  onChange,
  ...rest
}: TextAreaProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`
  const helperId = `${inputId}-helper`
  const countId = `${inputId}-count`
  const [ownValue, setOwnValue] = useState(defaultValue)
  const [typed, setTyped] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const count = maxLength === undefined ? '' : countText((value ?? ownValue).length, maxLength)
  const describedBy = [error && errorId, helperText && helperId, count && countId]
    .filter(Boolean)
    .join(' ')

  // Screen readers hear the count after a pause in typing, not on every key.
  useEffect(() => {
    if (!typed) return
    const timer = setTimeout(() => setAnnouncement(count), 1000)
    return () => clearTimeout(timer)
  }, [typed, count])

  return (
    <div className={`wa11y-text-field ${className}`.trim()}>
      <label htmlFor={inputId}>
        {label}
        {required && <span className="wa11y-field-hint" aria-hidden="true"> (required)</span>}
        {readOnly && <span className="wa11y-field-hint" aria-hidden="true"> (read only)</span>}
      </label>
      <textarea
        {...rest}
        id={inputId}
        value={value ?? ownValue}
        required={required}
        readOnly={readOnly}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        onChange={(event) => {
          setOwnValue(event.target.value)
          setTyped(true)
          onChange?.(event)
        }}
      />
      {error && <FieldMessage id={errorId} status="error">{error}</FieldMessage>}
      {(helperText || count) && (
        <div className="wa11y-field-support">
          {helperText && <FieldMessage id={helperId}>{helperText}</FieldMessage>}
          {count && <FieldMessage id={countId}>{count}</FieldMessage>}
        </div>
      )}
      {count && (
        <span role="status" className="wa11y-visually-hidden">
          {announcement}
        </span>
      )}
    </div>
  )
}
