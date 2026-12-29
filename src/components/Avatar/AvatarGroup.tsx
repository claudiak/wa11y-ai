import { Avatar, type AvatarProps } from './Avatar'

export interface AvatarGroupProps {
  /** The first 3 are shown. */
  people: (Pick<AvatarProps, 'photo' | 'initials'> & { name: string })[]
  /** How many people there are in all. Leave it out when `people` has everyone. */
  total?: number
  size?: 24 | 32 | 40
  /** The full name of the group for screen readers. */
  labelText?: (names: string[], more: number) => string
}

function nameGroup(names: string[], more: number) {
  const all = more > 0 ? [...names, `${more} more`] : names
  return all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : (all[0] ?? '')
}

/** A few people and how many more there are. Not pressable by itself. */
export function AvatarGroup({
  people,
  total = people.length,
  size = 40,
  labelText = nameGroup,
}: AvatarGroupProps) {
  const shown = people.slice(0, 3)
  const more = Math.max(total - shown.length, 0)

  return (
    <span
      className="wa11y-avatar-group"
      data-size={size}
      role="img"
      aria-label={labelText(shown.map((person) => person.name), more)}
    >
      <span className="wa11y-avatar-group-people">
        {shown.map((person) => (
          <Avatar key={person.name} {...person} size={size} decorative />
        ))}
      </span>
      {more > 0 && <span>+{more}</span>}
    </span>
  )
}
