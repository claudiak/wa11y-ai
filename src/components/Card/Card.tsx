import type { MouseEventHandler, ReactNode } from 'react'

interface ContentProps {
  /** A heading. In a link card it is also the link, so keep it short. */
  title: string
  /** The level that fits the page. The look stays the same. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** A few words above everything, such as "Your next step". */
  note?: string
  /** The address of a picture. */
  picture?: string
  /** Leave it empty when the picture only decorates. */
  pictureAlt?: string
  /** A small Badge. */
  badge?: ReactNode
  /** An AvatarGroup with size={24}. */
  people?: ReactNode
  description?: string
  /** A ProgressBar. */
  progress?: ReactNode
  /** An AvatarListing with size={32}. */
  author?: ReactNode
  children?: never
}

interface StaticProps extends ContentProps {
  /**
   * One main Button and one second Button. The label can be short, such as "Join".
   * Give the full name in aria-label, starting with the same word: "Join Blue Lake".
   */
  actions?: ReactNode
  href?: never
  onClick?: never
}

interface LinkProps extends ContentProps {
  /** Makes a link card. The whole card can be pressed, so put no buttons or links inside. */
  href: string
  /** For apps that change pages without loading them again. */
  onClick?: MouseEventHandler<HTMLAnchorElement>
  actions?: never
}

/** Any content, such as a chart or a form. */
type SlotProps = { children: ReactNode } & {
  [Key in Exclude<keyof StaticProps, 'children'>]?: never
}

export type CardProps = StaticProps | LinkProps | SlotProps

/**
 * Groups content and actions about one thing. Put a group of cards in a list,
 * so people hear how many there are.
 */
export function Card(props: CardProps) {
  if (props.title === undefined) return <div className="wa11y-card">{props.children}</div>

  const {
    title,
    headingLevel = 3,
    note,
    picture,
    pictureAlt = '',
    badge,
    people,
    description,
    progress,
    author,
    actions,
    href,
    onClick,
  } = props
  const Heading = `h${headingLevel}` as const

  return (
    <div className="wa11y-card" data-type={href === undefined ? undefined : 'link'}>
      {note && <p className="wa11y-card-note">{note}</p>}
      {picture && <img src={picture} alt={pictureAlt} />}
      {(badge || people) && (
        <div className="wa11y-card-meta">
          {badge}
          {people}
        </div>
      )}
      <div className="wa11y-card-text">
        <Heading className="wa11y-h3">
          {href === undefined ? (
            title
          ) : (
            <a href={href} onClick={onClick}>
              {title}
            </a>
          )}
        </Heading>
        {description && <p>{description}</p>}
      </div>
      {progress}
      {author}
      {actions && <div className="wa11y-card-actions">{actions}</div>}
    </div>
  )
}
