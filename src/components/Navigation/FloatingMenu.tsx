import { Icon } from '../Icon/Icon'
import type { IconName } from '../Icon/icon-paths'
import type { NavigationLink } from './navigation-link'

export interface FloatingMenuLink extends NavigationLink {
  icon: IconName
}

export interface FloatingMenuProps {
  /** 3 to 5 links, the same as in the Header. */
  links: FloatingMenuLink[]
  /** The name for screen readers. */
  label?: string
  /** For a second SkipLink, "Go to main menu". PageLayout adds that by itself. */
  id?: string
}

/**
 * The main menu under 1024px. It floats at the bottom, close to the thumb. Put it
 * last on the page. From 1024px, the Header has the main links.
 */
export function FloatingMenu({ links, label = 'Main', id }: FloatingMenuProps) {
  return (
    <nav id={id} className="wa11y-floating-menu" aria-label={label}>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <a
              className="wa11y-floating-menu-item"
              href={link.href}
              aria-current={link.current ? 'page' : undefined}
              onClick={link.onClick}
            >
              <Icon name={link.icon} />
              <span>{link.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
