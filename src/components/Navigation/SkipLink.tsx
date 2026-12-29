export interface SkipLinkProps {
  /** The id of the place to jump to, such as "#content". */
  href: string
  /** Say where it goes, such as "Go to content" or "Go to main menu". */
  children: string
}

/** The first link on the page. It is hidden until someone reaches it with Tab. */
export function SkipLink({ href, children }: SkipLinkProps) {
  return (
    <a className="wa11y-skip-link" href={href}>
      {children}
    </a>
  )
}
