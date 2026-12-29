import type { ReactNode } from 'react'
import { stack } from './layout'

interface SectionProps {
  id: string
  title: string
  /** Shown before the title, such as breadcrumbs. */
  before?: ReactNode
  children: ReactNode
}

/** A part of the page. Links in the menus move people to its title. */
export function Section({ id, title, before, children }: SectionProps) {
  return (
    <section style={{ ...stack, gap: 20, paddingBlockStart: 24, borderBlockStart: '1px solid var(--wa11y-border-subtle)' }}>
      {before}
      <h2 id={id} tabIndex={-1} style={{ margin: 0 }}>{title}</h2>
      {children}
    </section>
  )
}
