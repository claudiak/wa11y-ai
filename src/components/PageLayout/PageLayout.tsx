import type { ReactNode } from 'react'
import { SkipLink } from '../Navigation/SkipLink'
import { useSmallScreen } from '../useMedia'

export interface PageLayoutProps {
  /** The h1. Also give the page its own title in the browser tab. */
  title: string
  /** One short sentence under the title. */
  description?: string
  /** One Button for the main action of the page, such as "Add course". On phones it goes under the title. */
  action?: ReactNode
  /** The main content. Use h2 and h3 inside, with no gaps. */
  children?: ReactNode
  /**
   * Every page has the same width, up to 1440px, and the header and footer follow it. This
   * only says how the content uses that width. One column is for reading: text in the
   * middle, up to 720px. Form is fields in the middle, up to 560px. Full uses all the
   * width, for a page with a sidebar, or a dashboard.
   */
  layout?: 'one-column' | 'form' | 'full'
  /** A Header. For small screens, give it the Sidebar in `menu`. */
  header: ReactNode
  /** A Sidebar, when the area has its own links. It shows from 1024px. */
  sidebar?: ReactNode
  /**
   * Help that stays next to the content, from 1024px. Give it a section with the class
   * `wa11y-page-panel` and a name. On smaller screens, use a dialog with the same class,
   * so it covers the page and Tab stays inside. See the template Help panel.
   */
  panel?: ReactNode
  /** Cards in a row above the content, for a dashboard. Give each one a key. */
  cards?: ReactNode[]
  /** An h2 above the cards. */
  cardsTitle?: string
  /** A Footer. */
  footer: ReactNode
  /** A FloatingMenu with the main links. It shows under 1024px. */
  floatingMenu?: ReactNode
  skipToContent?: string
  skipToMenu?: string
}

/**
 * The frame of every page. It sets the grid, the regions and the reading order,
 * and adds the Skip Links.
 */
export function PageLayout({
  title,
  description,
  action,
  children,
  layout = 'one-column',
  header,
  sidebar,
  panel,
  cards,
  cardsTitle,
  footer,
  floatingMenu,
  skipToContent = 'Go to content',
  skipToMenu = 'Go to main menu',
}: PageLayoutProps) {
  const isSmallScreen = useSmallScreen()
  const hasFloatingMenu = isSmallScreen && floatingMenu

  return (
    <div className="wa11y-page" data-layout={layout}>
      <SkipLink href="#content">{skipToContent}</SkipLink>
      {hasFloatingMenu && <SkipLink href="#main-menu">{skipToMenu}</SkipLink>}
      {header}
      <div className="wa11y-page-body">
        {!isSmallScreen && sidebar}
        <main id="content" tabIndex={-1}>
          <div className="wa11y-page-title">
            <div>
              <h1>{title}</h1>
              {description && <p>{description}</p>}
            </div>
            {action}
          </div>
          {cards && cardsTitle && <h2>{cardsTitle}</h2>}
          {cards && (
            <ul role="list" className="wa11y-page-cards">
              {cards.map((card, index) => (
                <li key={(card as { key?: string } | null)?.key ?? index}>{card}</li>
              ))}
            </ul>
          )}
          {children}
        </main>
        {panel}
      </div>
      {footer}
      {hasFloatingMenu && <div id="main-menu">{floatingMenu}</div>}
    </div>
  )
}
