import type { MouseEventHandler } from 'react'
import { Avatar, type AvatarProps } from './Avatar'

export interface AvatarListingProps extends Pick<AvatarProps, 'photo' | 'initials'> {
  name: string
  /** One short detail, such as "Designer". */
  description?: string
  size?: 24 | 32 | 40
  /** Opens the profile. Leave it out when it only shows who it is. */
  href?: string
  /** For apps that change pages without loading them again. */
  onClick?: MouseEventHandler<HTMLAnchorElement>
}

/** A person with their name. */
export function AvatarListing({
  name,
  photo,
  initials,
  description,
  size = 40,
  href,
  onClick,
}: AvatarListingProps) {
  const content = (
    <>
      <Avatar name={name} photo={photo} initials={initials} size={size} decorative />
      <span className="wa11y-avatar-listing-text">
        <span className="wa11y-avatar-listing-name">{name}</span>{' '}
        {description && <span className="wa11y-avatar-listing-description">{description}</span>}
      </span>
    </>
  )

  return href === undefined ? (
    <span className="wa11y-avatar-listing" data-size={size}>
      {content}
    </span>
  ) : (
    <a className="wa11y-avatar-listing" data-size={size} href={href} onClick={onClick}>
      {content}
    </a>
  )
}
