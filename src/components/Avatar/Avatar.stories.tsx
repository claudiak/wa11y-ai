import { expect, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Avatar } from './Avatar'
import { AvatarGroup } from './AvatarGroup'
import { AvatarListing } from './AvatarListing'
import { photos } from './example-photo'

const meta = preview.meta({
  title: 'Components/Avatar',
  component: Avatar,
  subcomponents: { AvatarListing, AvatarGroup },
  args: { name: 'Ada Holm' },
})

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 24 } as const
const people = [
  { name: 'Luna', photo: photos.luna },
  { name: 'Elio', photo: photos.elio },
  { name: 'Ada', photo: photos.ada },
]

export const Photo = meta.story({
  args: { photo: photos.ada },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Ada Holm' })).toBeVisible()
  },
})

export const Initials = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Ada Holm' })).toHaveTextContent('AH')
  },
})

/** The illustrated people from the UI Kit in Figma. */
export const People = meta.story({
  render: () => (
    <div style={row}>
      {Object.entries(photos).map(([name, photo]) => (
        <Avatar key={name} name={name[0].toUpperCase() + name.slice(1)} photo={photo} size={64} />
      ))}
    </div>
  ),
})

/** When there is no name yet. */
export const IconOnly = meta.story({ name: 'Icon', args: { name: undefined } })

/** Size 24 shows one initial, because two do not fit. */
export const Sizes = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {[{ name: 'Ada Holm', photo: photos.ada }, { name: 'Ada Holm' }, {}].map((person, index) => (
        <div key={index} style={row}>
          {([24, 32, 40, 64] as const).map((size) => (
            <Avatar key={size} {...person} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
})

/** The initials show when the photo does not load. */
export const PhotoDoesNotLoad = meta.story({
  args: { photo: 'data:image/png;base64,broken' },
  play: async ({ canvas }) => {
    await waitFor(() => expect(canvas.getByRole('img')).toHaveTextContent('AH'))
  },
})

/** The name is next to the avatar, so screen readers hear it once. */
export const Listing = meta.story({
  render: () => (
    <div style={row}>
      {([40, 32, 24] as const).map((size) => (
        <AvatarListing key={size} name="Ada Holm" photo={photos.ada} description="Designer" size={size} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).toBeNull()
  },
})

/** Opens the profile. */
export const ListingLink = meta.story({
  render: () => (
    <div style={row}>
      {([40, 32, 24] as const).map((size) => (
        <AvatarListing key={size} name="Ada Holm" description={`Designer, size ${size}`} size={size} href={`#ada-${size}`} />
      ))}
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'Ada Holm Designer, size 24' })
    await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    await userEvent.tab()
    await expect(canvas.getAllByRole('link')[0]).toHaveFocus()
  },
})

/** Screen readers hear "Luna, Elio, Ada and 22 more". */
export const Group = meta.story({
  render: () => (
    <div style={row}>
      {([40, 32, 24] as const).map((size) => (
        <AvatarGroup key={size} people={people} total={25} size={size} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('img', { name: 'Luna, Elio, Ada and 22 more' })).toHaveLength(3)
  },
})

export const UserProfile = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile} style={row}>
          <Avatar name="Ada Holm" />
          <Avatar />
          <AvatarListing name="Ada Holm" description={profile} href={`#${profile}`} />
        </div>
      ))}
    </div>
  ),
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })
