import { useContext } from 'react'
import { RadioContext } from './radio-context'

export interface RadioProps {
  /** Sent with the form when this option is selected. */
  value: string
  label: string
}

/** One option in a RadioGroup. For a single choice on its own, use Checkbox. */
export function Radio({ value, label }: RadioProps) {
  const group = useContext(RadioContext)
  if (!group) throw new Error('Radio must be inside a RadioGroup, which gives it a question.')

  return (
    <label className="wa11y-radio">
      <input
        type="radio"
        name={group.name}
        value={value}
        checked={group.value === value}
        onChange={() => group.onSelect(value)}
      />
      <span>{label}</span>
    </label>
  )
}
