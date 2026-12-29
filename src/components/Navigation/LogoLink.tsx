import type { MouseEventHandler, ReactNode } from 'react'

export interface LogoLinkProps {
  /** The name for screen readers. Start with the words in the logo, such as "wA11y home". */
  'aria-label': string
  /** The logo. */
  children: ReactNode
  href?: string
  /** For apps that change pages without loading them again. */
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

/** The logo in the Header. It opens the home page. */
export function LogoLink({ href = '/', ...props }: LogoLinkProps) {
  return <a {...props} className="wa11y-logo-link" href={href} />
}
