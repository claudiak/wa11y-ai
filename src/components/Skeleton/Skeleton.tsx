import type { ReactNode } from 'react'

export interface SkeletonProps {
  /** Says what is loading, such as "Loading courses". Only screen readers hear it. */
  label: string
  /** Match the layout that is coming, so the page does not jump. */
  type?: 'text' | 'avatar-listing' | 'card' | 'table'
  /** How many people, cards or table rows to show. */
  count?: number
  /**
   * Keep the skeleton in the page and change this, so screen readers hear when
   * loading starts and ends.
   */
  loading?: boolean
  /** Announced when loading ends, such as "12 courses loaded". Not shown on screen. */
  resultMessage?: string
  /** The real content. It takes the place of the shapes when loading ends. */
  children?: ReactNode
}

const Line = ({ width, tall }: { width?: number; tall?: boolean }) => (
  <span className="wa11y-skeleton-shape" data-tall={tall} style={{ width }} />
)

const Person = () => (
  <div className="wa11y-skeleton-person">
    <span className="wa11y-skeleton-shape" data-shape="circle" />
    <div>
      <Line width={120} />
      <Line width={80} />
    </div>
  </div>
)

const shapes = {
  text: () => (
    <div className="wa11y-skeleton-text">
      <Line width={180} tall />
      <Line />
      <Line />
      <Line width={200} />
    </div>
  ),
  'avatar-listing': Person,
  card: () => (
    <div className="wa11y-card">
      <span className="wa11y-skeleton-shape" data-shape="picture" />
      <Line width={64} tall />
      <Line width={200} tall />
      <Line />
      <Line width={160} />
    </div>
  ),
  table: () => (
    <div className="wa11y-skeleton-row">
      <Person />
      <Line />
      <Line />
    </div>
  ),
}

/**
 * Gray shapes in the place of content that is still loading. For a small area or a
 * button, use Spinner. If loading fails, show an Alert with Try again instead.
 */
export function Skeleton({
  label,
  type = 'text',
  count = type === 'table' ? 3 : 1,
  loading = true,
  resultMessage = '',
  children,
}: SkeletonProps) {
  const Shape = shapes[type]

  return (
    <div>
      {/* Outside the busy area, because screen readers can wait with news inside it. */}
      <span role="status" className="wa11y-visually-hidden">
        {loading ? label : resultMessage}
      </span>
      <div aria-busy={loading}>
        {loading ? (
          <div className="wa11y-skeleton" data-type={type} aria-hidden="true">
            {Array.from({ length: count }, (_, index) => (
              <Shape key={index} />
            ))}
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  )
}
