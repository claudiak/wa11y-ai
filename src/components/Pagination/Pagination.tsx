import type { MouseEvent } from 'react'
import { Icon } from '../Icon/Icon'
import { usePhone } from '../useMedia'

export interface PaginationProps {
  /** The page people are on now, starting at 1. */
  page: number
  /** How many pages there are. With one page or none, nothing shows. */
  total: number
  /** The address of each page, such as (page) => `?page=${page}`. */
  getHref: (page: number) => string
  /**
   * For apps that change pages without loading them again: call event.preventDefault(),
   * show the page, move focus to the heading of the list, and update the title of the
   * page, such as "Results, page 5 of 68".
   */
  onPageChange?: (page: number, event: MouseEvent<HTMLAnchorElement>) => void
  /** Compact shows only the position. Auto uses it on small screens. */
  view?: 'auto' | 'full' | 'compact'
  /** The name of the navigation for screen readers. */
  label?: string
  previousText?: string
  nextText?: string
  /** The word screen readers hear with each link, such as "Page 4" and "Next page". */
  pageText?: string
  /** The words of the compact view. */
  positionText?: (page: number, total: number) => string
}

/** The first page, the last one, and three around the current one. 0 is a gap. */
function getPages(page: number, total: number) {
  const start = Math.max(1, Math.min(page - 1, total - 2))
  const pages = [...new Set([1, start, start + 1, start + 2, total])].filter((n) => n <= total)
  return pages.flatMap((n, index) => {
    const skipped = index === 0 ? 0 : n - pages[index - 1] - 1
    // A gap for a single page would only hide it.
    return skipped === 0 ? [n] : skipped === 1 ? [n - 1, n] : [0, n]
  })
}

/**
 * Moves between the pages of a long list. On the first page there is no Previous,
 * and on the last page there is no Next. For the steps of a form, use a stepper.
 */
export function Pagination({
  page,
  total,
  getHref,
  onPageChange,
  view = 'auto',
  label = 'Pagination',
  previousText = 'Previous',
  nextText = 'Next',
  pageText = 'Page',
  positionText = (page, total) => `Page ${page} of ${total}`,
}: PaginationProps) {
  const isPhone = usePhone()
  const isCompact = view === 'compact' || (view === 'auto' && isPhone)
  if (total <= 1) return null

  const linkTo = (target: number) => ({
    href: getHref(target),
    onClick: (event: MouseEvent<HTMLAnchorElement>) => onPageChange?.(target, event),
  })
  const hiddenWord = <span className="wa11y-visually-hidden"> {pageText.toLowerCase()}</span>

  return (
    <nav className="wa11y-pagination" data-view={isCompact ? 'compact' : 'full'} aria-label={label}>
      <ul>
        {page > 1 && (
          <li>
            <a {...linkTo(page - 1)} rel="prev">
              <Icon name="arrow-back" size={20} />
              <span>{previousText}</span>
              {hiddenWord}
            </a>
          </li>
        )}
        {isCompact ? (
          <li className="wa11y-pagination-position">{positionText(page, total)}</li>
        ) : (
          getPages(page, total).map((number, index) =>
            number === 0 ? (
              <li key={`gap-${index}`} className="wa11y-pagination-gap" aria-hidden="true">
                <Icon name="more" size={20} />
              </li>
            ) : (
              <li key={number}>
                <a {...linkTo(number)} aria-current={number === page ? 'page' : undefined}>
                  <span className="wa11y-visually-hidden">{pageText} </span>
                  <span>{number}</span>
                </a>
              </li>
            ),
          )
        )}
        {page < total && (
          <li>
            <a {...linkTo(page + 1)} rel="next">
              <span>{nextText}</span>
              {hiddenWord}
              <Icon name="arrow-forward" size={20} />
            </a>
          </li>
        )}
      </ul>
    </nav>
  )
}
