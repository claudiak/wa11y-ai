import type { MouseEventHandler } from 'react'

export interface NavigationLink {
  /** A short name, best in one word. */
  label: string
  href: string
  /** The page people are on now. */
  current?: boolean
  /** For apps that change pages without loading them again. */
  onClick?: MouseEventHandler<HTMLAnchorElement>
}
