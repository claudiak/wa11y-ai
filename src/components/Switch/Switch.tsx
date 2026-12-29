import { useId, type InputHTMLAttributes, type Ref } from 'react'

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'role' | 'disabled' | 'aria-disabled' | 'aria-checked' | 'aria-readonly'
>

export interface SwitchProps extends NativeProps {
  /** Name the setting, such as "Dark mode". Keep it the same when on and off. */
  label: string
  checked?: boolean
  /** Shows On or Off next to the label. Keep it when the setting is important. */
  statusText?: boolean
  onText?: string
  offText?: string
  /** People can reach and read it, but not change it. */
  readOnly?: boolean
  /** The input element. */
  ref?: Ref<HTMLInputElement>
}

/**
 * Turns one setting on or off right away, with no Save button.
 * In a form that needs saving, use Checkbox.
 */
export function Switch({
  label,
  statusText = true,
  onText = 'On',
  offText = 'Off',
  readOnly = false,
  id,
  className = '',
  onChange,
  onClick,
  ...rest
}: SwitchProps) {
  const generatedId = useId()

  return (
    <label
      className={`wa11y-switch ${className}`.trim()}
      data-readonly={readOnly || undefined}
    >
      <input
        {...rest}
        id={id ?? generatedId}
        type="checkbox"
        role="switch"
        aria-readonly={readOnly || undefined}
        onClick={(event) => {
          if (readOnly) event.preventDefault()
          onClick?.(event)
        }}
        onChange={(event) => {
          if (!readOnly) onChange?.(event)
        }}
      />
      <span>{label}</span>
      {/* Hidden from screen readers, because they already say on or off. */}
      {statusText && (
        <span className="wa11y-switch-status" aria-hidden="true">
          <span>{offText}</span>
          <span>{onText}</span>
        </span>
      )}
      {readOnly && <span className="wa11y-field-hint">(read only)</span>}
    </label>
  )
}
