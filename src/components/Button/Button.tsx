import { useImperativeHandle, type ButtonHTMLAttributes, type ReactNode, type Ref } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icon-paths'
import { useLoading } from './useLoading'

type NativeProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'disabled' | 'aria-disabled' | 'children'
>

export interface ButtonProps extends NativeProps {
  /** The visible label. Start with a verb. */
  children: ReactNode
  /** What the action means. The label must say it too, never color alone. */
  status?: 'user-profile' | 'action' | 'success' | 'warning' | 'destructive' | 'neutral'
  /** How much the button stands out. Do not put two primary buttons side by side. */
  type?: 'primary' | 'secondary'
  leadingIcon?: IconName
  trailingIcon?: IconName
  /**
   * The action is running. Change the label too, such as "Saving". The button
   * keeps focus, ignores presses, and its new label is announced.
   */
  loading?: boolean
  /** Announced when loading ends, such as "Saved" or "Could not save". */
  resultMessage?: string
  /** The HTML button type. Use "submit" to send a form. */
  htmlType?: 'button' | 'submit' | 'reset'
  /** The button element, for example to move focus back to it. */
  ref?: Ref<HTMLButtonElement>
}

/**
 * Starts an action on the current page. Use a link to go somewhere else.
 * There is no disabled state: keep the button on, and show an error that says
 * what is missing.
 */
export function Button({
  children,
  status = 'user-profile',
  type = 'primary',
  leadingIcon,
  trailingIcon,
  loading = false,
  resultMessage,
  htmlType = 'button',
  onClick,
  className = '',
  ref,
  ...rest
}: ButtonProps) {
  const { announcement, buttonProps } = useLoading({ loading, resultMessage, onClick })
  useImperativeHandle(ref, () => buttonProps.ref.current!, [buttonProps.ref])
  const firstIcon = loading ? 'spinner' : leadingIcon

  return (
    <>
      <button
        {...rest}
        {...buttonProps}
        type={htmlType}
        className={`wa11y-button ${className}`.trim()}
        data-status={status}
        data-type={type}
      >
        {firstIcon && <Icon name={firstIcon} />}
        <span>{children}</span>
        {trailingIcon && <Icon name={trailingIcon} />}
      </button>
      <span role="status" className="wa11y-visually-hidden">
        {announcement}
      </span>
    </>
  )
}
