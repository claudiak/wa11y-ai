import type { ReactNode } from 'react'
import { AccordionContext } from './accordion-context'

export interface AccordionProps {
  /** AccordionItem elements. Never put an accordion inside another. */
  children: ReactNode
  /** The level of the titles that fits the page. The look stays the same. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  iconPosition?: 'right' | 'left'
}

/**
 * Groups sections that people can open and close. More than one can stay open.
 * Do not hide something everyone needs.
 */
export function Accordion({ children, headingLevel = 3, iconPosition = 'right' }: AccordionProps) {
  return (
    <div className="wa11y-accordion" data-icon={iconPosition}>
      <AccordionContext value={{ headingLevel }}>{children}</AccordionContext>
    </div>
  )
}
