import type { AnchorHTMLAttributes, ReactNode, Ref } from 'react'
import { Icon } from '../Icon/Icon'

export interface LinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'type' | 'href' | 'target'> {
  /** Text that makes sense when read alone. Not "click here". */
  children: ReactNode
  /** Where the link goes. */
  href: string
  /** Inline sits inside a sentence. Standalone is on its own line, 44px high. */
  type?: 'inline' | 'standalone'
  /** Opens a new tab. Adds an icon, and says "opens in new tab" to screen readers. */
  opensInNewTab?: boolean
  ref?: Ref<HTMLAnchorElement>
}

/**
 * Goes to another page, section or file. Use Button to start an action.
 * There is no disabled state: remove the link and explain why.
 */
export function Link({
  children,
  type = 'inline',
  opensInNewTab = false,
  className = '',
  ...rest
}: LinkProps) {
  return (
    <a
      {...rest}
      target={opensInNewTab ? '_blank' : undefined}
      className={`wa11y-link ${className}`.trim()}
      data-type={type}
    >
      <span>{children}</span>
      {opensInNewTab && (
        <>
          <Icon name="open-in-new" size={16} />
          <span className="wa11y-visually-hidden"> (opens in new tab)</span>
        </>
      )}
    </a>
  )
}
