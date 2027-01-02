import type { ReactNode } from 'react'
import { Link } from '../Link/Link'
import type { NavigationLink } from '../Navigation/navigation-link'

export interface FooterProps {
  /** A LogoLink. */
  logo: ReactNode
  /** Always include Accessibility, so people can report a problem. Keep the same order on every page. */
  links: Omit<NavigationLink, 'current'>[]
}

/** The end of every page: logo and the links people look for last. */
export function Footer({ logo, links }: FooterProps) {
  return (
    <footer className="wa11y-footer">
      {logo}
      <ul role="list">
        {links.map(({ label, href, onClick }) => (
          <li key={href}>
            <Link type="standalone" href={href} onClick={onClick}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </footer>
  )
}
