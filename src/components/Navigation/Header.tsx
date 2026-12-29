import { useId, useRef, useState, type ReactNode } from 'react'
import { Button } from '../Button/Button'
import { useSmallScreen } from '../useMedia'
import type { NavigationLink } from './navigation-link'

export interface HeaderProps {
  /** A LogoLink. */
  logo: ReactNode
  /** The main links. Under 1024px they are not here: show them in a FloatingMenu. */
  links: NavigationLink[]
  /** Notifications and an AccountButton. Under 1024px, put the account in `menu`. */
  tools?: ReactNode
  /**
   * What the Menu button opens under 1024px: a Sidebar with canResize={false}, and the
   * account. Leave it out on pages with no Sidebar, and there is no Menu button.
   */
  menu?: ReactNode
  /** Tells the Menu button apart from the main menu, such as "Menu, your space". */
  menuName?: string
  /** The visible words of the Menu button. */
  menuLabel?: string
  closeLabel?: string
  /** The name of the main links for screen readers. */
  label?: string
  /** Auto follows the width of the screen. */
  view?: 'auto' | 'desktop' | 'mobile'
}

/** The top of every page: logo, main links and account. */
export function Header({
  logo,
  links,
  tools,
  menu,
  menuName = 'your space',
  menuLabel = 'Menu',
  closeLabel = 'Close',
  label = 'Main',
  view = 'auto',
}: HeaderProps) {
  const isSmallScreen = useSmallScreen()
  const isMobile = view === 'mobile' || (view === 'auto' && isSmallScreen)
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const id = useId()
  const buttonLabel = open ? closeLabel : menuLabel

  return (
    <header
      className="wa11y-header"
      data-view={isMobile ? 'mobile' : 'desktop'}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open || !isMobile) return
        setOpen(false)
        buttonRef.current?.focus()
      }}
    >
      <div className="wa11y-header-bar">
        {isMobile && menu && (
          <Button
            ref={buttonRef}
            type="secondary"
            leadingIcon={open ? 'close' : 'menu'}
            aria-label={`${buttonLabel}, ${menuName}`}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
          >
            {buttonLabel}
          </Button>
        )}
        {logo}
        {!isMobile && (
          <nav aria-label={label}>
            <ul className="wa11y-header-links">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    className="wa11y-header-item"
                    href={link.href}
                    aria-current={link.current ? 'page' : undefined}
                    onClick={link.onClick}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {!isMobile && tools && <div className="wa11y-header-tools">{tools}</div>}
      </div>
      {isMobile && menu && (
        <div
          id={id}
          className="wa11y-header-menu"
          hidden={!open}
          // Apps that change pages without loading keep the header, so close it here.
          onClick={(event) => {
            if ((event.target as Element).closest('a')) setOpen(false)
          }}
        >
          {menu}
        </div>
      )}
    </header>
  )
}
