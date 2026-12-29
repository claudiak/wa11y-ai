import type { MouseEventHandler, ReactNode } from 'react'
import { Logo } from '../Logo/Logo'

export interface LogoLinkProps {
  /** The name for screen readers. Start with the words in the logo, such as "wA11y.io home". */
  'aria-label': string
  /** Your own logo. Leave it out to show the wA11y one. */
  children?: ReactNode
  href?: string
  /** For apps that change pages without loading them again. */
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

/** The logo in the Header and the Footer. It opens the home page. */
export function LogoLink({ href = '/', children = <Logo decorative />, ...rest }: LogoLinkProps) {
  return (
    <a {...rest} className="wa11y-logo-link" href={href}>
      {children}
    </a>
  )
}
