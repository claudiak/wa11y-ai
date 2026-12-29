export const stack = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16, justifyItems: 'start' } as const
export const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 } as const
export const full = { width: '100%' } as const
/** Forms and text stay easy to read. */
export const narrow = { width: '100%', maxWidth: 560 } as const

/** Moves people to a title in this page, and screen readers read it. */
export function goTo(id: string) {
  const title = document.getElementById(id)
  title?.focus()
  title?.scrollIntoView()
}
