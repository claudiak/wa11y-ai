import { useId, useState, type ReactNode } from 'react'
import { FieldMessage } from '../FieldMessage/FieldMessage'
import { RadioContext } from './radio-context'

export interface RadioGroupProps {
  /** The question, read together with the options. */
  legend: string
  /** Radio elements, 4 at most. For more, use Dropdown. */
  children: ReactNode
  /** The name of the answer in the form. */
  name?: string
  /** The selected value. Leave it out to let the group remember it. */
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  helperText?: string
  /** One message for the whole group, such as "Error: choose how we should contact you". */
  error?: string
  /** Confirms something, such as "Saved". */
  success?: string
  /** Shows "(required)". Your form checks it, and shows an error if it is missing. */
  required?: boolean
  /** People can reach and read the options, but not change them. */
  readOnly?: boolean
  /** Lets an ErrorSummary link to the group. */
  id?: string
}

/**
 * A question where only one answer can be chosen. People cannot clear an answer,
 * so add an option such as "No preference" when the question is optional.
 */
export function RadioGroup({
  legend,
  children,
  name,
  value,
  defaultValue,
  onChange,
  helperText,
  error,
  success,
  required = false,
  readOnly = false,
  id,
}: RadioGroupProps) {
  const generatedId = useId()
  const [ownValue, setOwnValue] = useState(defaultValue)
  const helperId = `${generatedId}-helper`
  const messageId = `${generatedId}-message`
  const status = error ? 'error' : success ? 'success' : undefined
  const describedBy = [status && messageId, helperText && helperId].filter(Boolean).join(' ')

  function onSelect(next: string) {
    if (readOnly) return
    setOwnValue(next)
    onChange?.(next)
  }

  return (
    <fieldset
      id={id}
      // A plain group cannot be read only or have an error. A radio group can.
      role="radiogroup"
      className="wa11y-radio-group"
      data-status={status}
      data-readonly={readOnly || undefined}
      aria-describedby={describedBy || undefined}
      aria-invalid={error ? true : undefined}
      aria-readonly={readOnly || undefined}
    >
      <legend>
        {legend}
        {required && <span className="wa11y-field-hint"> (required)</span>}
        {readOnly && <span className="wa11y-field-hint"> (read only)</span>}
      </legend>
      {helperText && <FieldMessage id={helperId}>{helperText}</FieldMessage>}
      <div className="wa11y-radio-options">
        <RadioContext value={{ name: name ?? generatedId, value: value ?? ownValue, onSelect }}>
          {children}
        </RadioContext>
      </div>
      {status && (
        <FieldMessage id={messageId} status={status}>
          {error || success}
        </FieldMessage>
      )}
    </fieldset>
  )
}
