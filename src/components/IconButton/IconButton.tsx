import { useImperativeHandle, type ButtonHTMLAttributes, type Ref } from 'react'
import { Tooltip, type TooltipProps } from '../Tooltip/Tooltip'
import { useLoading } from '../Button/useLoading'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icon-paths'

type NativeProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'disabled' | 'aria-disabled' | 'aria-label' | 'children'
>

export interface IconButtonProps extends NativeProps {
  /** The name screen readers say. Name the action, not the picture: "Close dialog", not "X". */
  'aria-label': string
  /** Use a familiar icon. */
  icon: IconName
  /** How much the button stands out. */
  type?: 'primary' | 'secondary' | 'ghost'
  /** Where the tooltip with the name shows. */
  tooltipPosition?: TooltipProps['position']
  /** The action is running. Change the name too, such as "Refreshing". */
  loading?: boolean
  /** Announced when loading ends, such as "List refreshed". */
  resultMessage?: string
  /** The HTML button type. Use "submit" to send a form. */
  htmlType?: 'button' | 'submit' | 'reset'
  /** The button element, for example to move focus back to it. */
  ref?: Ref<HTMLButtonElement>
}

/**
 * A button with an icon and no visible text. Its name shows in a tooltip on hover and
 * keyboard focus, but not on touch screens. Prefer Button with a label when there is room.
 */
export function IconButton({
  'aria-label': label,
  icon,
  type = 'primary',
  tooltipPosition,
  loading = false,
  resultMessage,
  htmlType = 'button',
  onClick,
  className = '',
  ref,
  ...rest
}: IconButtonProps) {
  const { announcement, buttonProps } = useLoading({ loading, resultMessage, onClick })
  useImperativeHandle(ref, () => buttonProps.ref.current!, [buttonProps.ref])

  return (
    <>
      <Tooltip message={label} position={tooltipPosition}>
        <button
          {...rest}
          aria-label={label}
          {...buttonProps}
          type={htmlType}
          className={`wa11y-button wa11y-icon-button ${className}`.trim()}
          data-type={type}
        >
          <Icon name={loading ? 'spinner' : icon} />
        </button>
      </Tooltip>
      <span role="status" className="wa11y-visually-hidden">
        {announcement}
      </span>
    </>
  )
}
