import { Icon } from '../Icon/Icon'

export interface FilterChipProps {
  /** The visible label. It never changes, also when the filter is on. */
  children: string
  /** The filter is on. */
  pressed: boolean
  onChange: (pressed: boolean) => void
}

/**
 * Turns a filter on or off. People can choose more than one. For one choice from
 * a set, use Radio. For a status, use Badge.
 */
export function FilterChip({ children, pressed, onChange }: FilterChipProps) {
  return (
    <button
      type="button"
      className="wa11y-filter-chip"
      aria-pressed={pressed}
      onClick={() => onChange(!pressed)}
    >
      <span className="wa11y-chip">
        {pressed && <Icon name="check" size={20} />}
        <span>{children}</span>
      </span>
    </button>
  )
}
