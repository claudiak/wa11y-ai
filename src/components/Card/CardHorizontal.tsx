import type { ReactNode } from 'react'
import { IconButton } from '../IconButton/IconButton'

export interface CardHorizontalProps {
  title: string
  /** The level that fits the page. The look stays the same. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  description?: string
  /** An img with alt="", a decorative Avatar with size={40}, or an Icon with size={32}. */
  leading?: ReactNode
  /**
   * A Button with type="secondary". The label can be short, such as "Join". Give the
   * full name in aria-label, starting with the same word: "Join Blue Lake".
   */
  action?: ReactNode
  /** Shows a close button. After closing, move focus to the next card or to the heading. */
  onClose?: () => void
  /** The name of the close button. */
  closeLabel?: string
}

/** A short card in one line, for lists of people, groups or suggestions. */
export function CardHorizontal({
  title,
  headingLevel = 3,
  description,
  leading,
  action,
  onClose,
  closeLabel = `Close ${title}`,
}: CardHorizontalProps) {
  const Heading = `h${headingLevel}` as const

  return (
    <div className="wa11y-card-horizontal">
      {leading}
      <div className="wa11y-card-horizontal-text">
        <Heading className="wa11y-h4">{title}</Heading>
        {description && <p>{description}</p>}
      </div>
      {(action || onClose) && (
        <div className="wa11y-card-horizontal-actions">
          {action}
          {onClose && (
            <IconButton icon="close" type="ghost" aria-label={closeLabel} onClick={onClose} />
          )}
        </div>
      )}
    </div>
  )
}
