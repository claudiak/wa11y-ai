import { Icon } from '../Icon/Icon'

export interface SpinnerProps {
  /** Says what is loading, such as "Loading your files". */
  label: string
  /** Small goes inside a component, default next to text, and large in the middle of an empty area. */
  size?: 'small' | 'default' | 'large'
  /**
   * Keep the spinner in the page and change this, so screen readers hear when
   * loading starts and ends.
   */
  loading?: boolean
  /** Announced when loading ends, such as "Files loaded". Not shown on screen. */
  resultMessage?: string
}

const iconSizes = { small: 20, default: 24, large: 48 } as const

/**
 * Shows that something small is loading and will be ready soon. Leave it out for
 * waits under one second. After 10 seconds, explain and offer Cancel or Try again.
 */
export function Spinner({
  label,
  size = 'default',
  loading = true,
  resultMessage = '',
}: SpinnerProps) {
  return (
    <span
      role="status"
      className={loading ? 'wa11y-spinner-status' : 'wa11y-visually-hidden'}
      data-size={size}
    >
      {loading && <Icon name="spinner" size={iconSizes[size]} />}
      <span>{loading ? label : resultMessage}</span>
    </span>
  )
}
