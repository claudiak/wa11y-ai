import { useState } from 'react'
import { Icon } from '../Icon/Icon'

export interface AvatarProps {
  /** The full name. Without a photo it gives the initials, and without a name an icon shows. */
  name?: string
  /** The address of the photo. If it does not load, the initials show. */
  photo?: string
  size?: 24 | 32 | 40 | 64
  /** Use it when the name is written next to the avatar, so it is read only once. */
  decorative?: boolean
  /** Your own initials, for names where the first letters do not fit. */
  initials?: string
}

const iconSizes = { 24: 16, 32: 20, 40: 24, 64: 40 } as const

/** The first letter of the first and last name. */
function getInitials(name: string) {
  const words = name.trim().split(/\s+/)
  const first = [...words[0]][0] ?? ''
  const last = words.length > 1 ? [...words[words.length - 1]][0] : ''
  return (first + last).toUpperCase()
}

/** A photo, initials or an icon that stands for a person. Not pressable by itself. */
export function Avatar({
  name = '',
  photo,
  size = 40,
  decorative = false,
  initials = getInitials(name),
}: AvatarProps) {
  const [failedPhoto, setFailedPhoto] = useState<string>()
  const isHidden = decorative || !name

  return (
    <span
      className="wa11y-avatar"
      data-size={size}
      role={isHidden ? undefined : 'img'}
      aria-label={isHidden ? undefined : name}
      aria-hidden={isHidden || undefined}
    >
      {photo && photo !== failedPhoto ? (
        <img src={photo} alt="" onError={() => setFailedPhoto(photo)} />
      ) : initials ? (
        // Two letters do not fit in the smallest size.
        <span>{size === 24 ? [...initials][0] : initials}</span>
      ) : (
        <Icon name="person" size={iconSizes[size]} />
      )}
    </span>
  )
}
