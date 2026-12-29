import { use, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../Icon/Icon'
import { AccordionContext } from './accordion-context'

export interface AccordionItemProps {
  /** Say what is inside. */
  title: string
  /** One short line under the title, such as "2 of 3 done". Screen readers say it after the title. */
  summary?: string
  /** Any content, such as text, a list or a form. */
  children: ReactNode
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/** One section inside an Accordion. The search of the browser can find and open it. */
export function AccordionItem({
  title,
  summary,
  children,
  defaultOpen = false,
  onOpenChange,
}: AccordionItemProps) {
  const { headingLevel } = use(AccordionContext)
  const [open, setOpen] = useState(defaultOpen)
  const panelRef = useRef<HTMLDivElement>(null)
  const id = useId()
  const Heading = `h${headingLevel}` as const

  function change(next: boolean) {
    setOpen(next)
    onOpenChange?.(next)
  }

  // Closed text stays findable with the search of the browser, which then opens it.
  useLayoutEffect(() => {
    const panel = panelRef.current
    if (open || !panel) return
    panel.setAttribute('hidden', 'until-found')
    const onFound = () => change(true)
    panel.addEventListener('beforematch', onFound)
    return () => panel.removeEventListener('beforematch', onFound)
  })

  return (
    <div className="wa11y-accordion-item">
      <Heading className="wa11y-h4">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => change(!open)}
        >
          <span className="wa11y-accordion-text">
            <span>{title}</span>{' '}
            {summary && <span className="wa11y-accordion-summary">{summary}</span>}
          </span>
          <Icon name={open ? 'expand-less' : 'expand-more'} />
        </button>
      </Heading>
      <div ref={panelRef} id={`${id}-panel`} hidden={!open}>
        <div className="wa11y-accordion-content">{children}</div>
      </div>
    </div>
  )
}
