import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type InputHTMLAttributes,
  type Ref,
} from 'react'
import { FieldMessage } from '../FieldMessage/FieldMessage'

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'type'
  | 'checked'
  | 'disabled'
  | 'aria-disabled'
  | 'aria-invalid'
  | 'aria-describedby'
  | 'aria-readonly'
>

export interface CheckboxProps extends NativeProps {
  /** Say what turning it on does. Avoid negatives, such as "Do not email me". */
  label: string
  /** Hides the label on screen only, for example in a table. Screen readers still say it. */
  hideLabel?: boolean
  /** Use "mixed" for a parent when only some of its children are on. */
  checked?: boolean | 'mixed'
  /** Say how to fix it, such as "Error: agree to the terms to continue". */
  error?: string
  /** Confirms something, such as "Saved". */
  success?: string
  /** People can reach and read it, but not change it. */
  readOnly?: boolean
  /** The input element, for example to move focus to the first error. */
  ref?: Ref<HTMLInputElement>
}

/**
 * Turns one option on or off, or selects several from a list. For a setting that
 * applies at once, use a switch. Group related options in a fieldset with a legend.
 */
export function Checkbox({
  label,
  hideLabel = false,
  checked,
  error,
  success,
  readOnly = false,
  id,
  className = '',
  onChange,
  onClick,
  ref,
  ...rest
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const generatedId = useId()
  const messageId = `${id ?? generatedId}-message`
  const status = error ? 'error' : success ? 'success' : undefined

  useImperativeHandle(ref, () => inputRef.current!, [])

  // HTML has no attribute for mixed, and a press clears it, so set it after every render.
  useEffect(() => {
    if (inputRef.current && checked !== undefined) {
      inputRef.current.indeterminate = checked === 'mixed'
    }
  })

  return (
    <div className={className || undefined}>
      <label className="wa11y-checkbox" data-status={status} data-readonly={readOnly || undefined}>
        <input
          {...rest}
          ref={inputRef}
          id={id}
          type="checkbox"
          checked={checked === 'mixed' ? false : checked}
          aria-invalid={error ? true : undefined}
          aria-describedby={status && messageId}
          aria-readonly={readOnly || undefined}
          onClick={(event) => {
            if (readOnly) event.preventDefault()
            onClick?.(event)
          }}
          onChange={(event) => {
            if (!readOnly) onChange?.(event)
          }}
        />
        <span className={hideLabel ? 'wa11y-visually-hidden' : undefined}>{label}</span>
        {readOnly && !hideLabel && <span className="wa11y-field-hint">(read only)</span>}
      </label>
      {status && (
        <FieldMessage id={messageId} status={status}>
          {error || success}
        </FieldMessage>
      )}
    </div>
  )
}
