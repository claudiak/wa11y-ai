import type { MouseEventHandler } from 'react'
import { Icon } from '../Icon/Icon'
import { usePhone } from '../useMedia'

export interface BreadcrumbItem {
  label: string
  href: string
  /** For apps that change pages without loading them again. */
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

export interface BreadcrumbsProps {
  /** The levels above this page, from the top one down. */
  items: BreadcrumbItem[]
  /** The name of this page. It is plain text, not a link. */
  current: string
  /** Compact is one link to the level above. Auto uses it on small screens. */
  view?: 'auto' | 'full' | 'compact'
  /** The words of the compact link. */
  backText?: (label: string) => string
  /** The name of the navigation for screen readers. */
  label?: string
}

/**
 * Shows where people are in the site, and lets them go back up. Never the only
 * navigation. For the steps of a form, use a stepper.
 */
export function Breadcrumbs({
  items,
  current,
  view = 'auto',
  backText = (label) => `Back to ${label}`,
  label = 'Breadcrumbs',
}: BreadcrumbsProps) {
  const isPhone = usePhone()
  const parent = items.at(-1)
  const isCompact = parent && (view === 'compact' || (view === 'auto' && isPhone))

  return (
    <nav className="wa11y-breadcrumbs" aria-label={label}>
      {isCompact ? (
        <a className="wa11y-breadcrumb" data-type="back" href={parent.href} onClick={parent.onClick}>
          <Icon name="chevron-left" />
          <span>{backText(parent.label)}</span>
        </a>
      ) : (
        <ol>
          {items.map((item) => (
            <li key={item.href}>
              <a className="wa11y-breadcrumb" href={item.href} onClick={item.onClick}>
                <span>{item.label}</span>
                <Icon name="chevron-right" size={20} />
              </a>
            </li>
          ))}
          <li>
            <span className="wa11y-breadcrumb" aria-current="page">
              {current}
            </span>
          </li>
        </ol>
      )}
    </nav>
  )
}
