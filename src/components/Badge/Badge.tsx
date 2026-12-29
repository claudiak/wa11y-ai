import type { ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icon-paths'

export interface BadgeProps {
  /** One or two words that say the whole status, such as "Paid" or "3 new messages". */
  children: ReactNode
  status?: 'user-profile' | 'info' | 'success' | 'warning' | 'destructive' | 'neutral'
  /** Use solid only for the one thing that needs attention, such as "New". */
  type?: 'subtle' | 'solid'
  size?: 'default' | 'small'
  /** Subtle colors look alike, so each status has its own icon. Keep it when you can. */
  statusIcon?: boolean
  /** Your own icon, in place of the status icon. */
  leadingIcon?: IconName
}

const icons: Partial<Record<NonNullable<BadgeProps['status']>, IconName>> = {
  info: 'info',
  success: 'check-circle',
  warning: 'warning',
  destructive: 'error',
}

/**
 * Describes the thing next to it, such as a status or a count. Never interactive.
 * If it changes while people are on the page, announce it in a live region.
 */
export function Badge({
  children,
  status = 'user-profile',
  type = 'subtle',
  size = 'default',
  statusIcon = true,
  leadingIcon,
}: BadgeProps) {
  const icon = leadingIcon ?? (statusIcon && type === 'subtle' ? icons[status] : undefined)

  return (
    <span className="wa11y-badge" data-status={status} data-type={type} data-size={size}>
      {icon && <Icon name={icon} size={16} />}
      <span>{children}</span>
    </span>
  )
}
