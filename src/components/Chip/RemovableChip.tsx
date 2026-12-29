import { Icon } from '../Icon/Icon'

export interface RemovableChipProps {
  /** The value someone chose. */
  children: string
  /** Remove the value from your list here. Always give people a way to add it back. */
  onRemove: () => void
  /** The name of the remove button. It includes the value, such as "Remove Ireland". */
  removeLabel?: string
}

/** Shows a value someone chose, with a button to remove it. Put it in a ChipGroup, which moves focus. */
export function RemovableChip({
  children,
  onRemove,
  removeLabel = `Remove ${children}`,
}: RemovableChipProps) {
  return (
    <span className="wa11y-removable-chip">
      <span className="wa11y-chip">{children}</span>
      <button type="button" aria-label={removeLabel} onClick={onRemove}>
        <span>
          <Icon name="close" size={20} />
        </span>
      </button>
    </span>
  )
}
