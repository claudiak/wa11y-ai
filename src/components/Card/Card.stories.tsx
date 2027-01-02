import { useRef, useState } from 'react'
import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Avatar } from '../Avatar/Avatar'
import { AvatarGroup } from '../Avatar/AvatarGroup'
import { AvatarListing } from '../Avatar/AvatarListing'
import { photos } from '../Avatar/example-photo'
import { Badge } from '../Badge/Badge'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import { ProgressBar } from '../ProgressBar/ProgressBar'
import { Card } from './Card'
import { CardHorizontal } from './CardHorizontal'
import { pictures } from './example-picture'

const people = (
  <AvatarGroup
    size={24}
    total={25}
    people={[
      { name: 'Luna', photo: photos.luna },
      { name: 'Elio', photo: photos.elio },
      { name: 'Ada', photo: photos.ada },
    ]}
  />
)
const content = {
  title: 'Memory techniques',
  description: 'Learn proven ways to remember more.',
  picture: pictures.hills,
  badge: <Badge status="neutral" size="small">Study</Badge>,
  people,
}
const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(17rem, 100%), 1fr))',
  gap: 16,
  margin: 0,
  padding: 0,
  listStyle: 'none',
} as const

const meta = preview.meta({
  title: 'Components/Card',
  component: Card,
  subcomponents: { CardHorizontal },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
})

const onStart = fn()

/** It has its own buttons. Screen readers hear "Start now, Memory techniques". */
export const Static = meta.story({
  render: () => (
    <Card
      {...content}
      actions={
        <>
          <Button aria-label="Start now, Memory techniques" onClick={onStart}>Start now</Button>
          <Button type="secondary" aria-label="Skip Memory techniques">Skip</Button>
        </>
      }
    />
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { level: 3, name: 'Memory techniques' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Start now, Memory techniques' }))
    await expect(onStart).toHaveBeenCalledOnce()
  },
})

/** It opens one page. The whole card can be pressed, and Tab stops once. */
export const LinkCard = meta.story({
  name: 'Link',
  render: () => <Card {...content} href="#memory" />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'Memory techniques' })
    const box = canvasElement.querySelector('.wa11y-card')!.getBoundingClientRect()
    // The corner of the picture also belongs to the link.
    await expect(document.elementFromPoint(box.left + 30, box.top + 30)).toBe(link)
    await userEvent.tab()
    await expect(link).toHaveFocus()
  },
})

export const Simple = meta.story({
  render: () => <Card title="Memory techniques" description="Learn proven ways to remember more." />,
})

export const Full = meta.story({
  render: () => (
    <Card
      {...content}
      note="Your next step"
      progress={<ProgressBar label="Lessons done" value={40} helperText="4 of 10 lessons" />}
      author={<AvatarListing name="Ada Holm" photo={photos.ada} description="10 min read" size={32} />}
      actions={<Button aria-label="Start now, Memory techniques">Start now</Button>}
    />
  ),
})

/** Any content, such as a chart or a form. */
export const Slot = meta.story({
  render: () => (
    <Card>
      <p>Put any content here, such as a chart or a form.</p>
    </Card>
  ),
})

/** Cards in a list, so people hear how many there are. */
export const List = meta.story({
  render: () => (
    <ul role="list" style={grid}>
      <li><Card title="Memory techniques" picture={pictures.hills} href="#memory" /></li>
      <li><Card title="Learn to focus" picture={pictures.lake} href="#focus" /></li>
      <li><Card title="Take better notes" picture={pictures.forest} href="#notes" /></li>
    </ul>
  ),
  decorators: [(Story) => <div style={{ width: 'calc(100vw - 48px)' }}><Story /></div>],
})

const suggestions = [
  { title: 'Blue Lake', description: 'Travel group', action: 'Join', leading: <img src={pictures.lake} alt="" /> },
  { title: 'Ada Holm', description: 'Designer', action: 'Follow', leading: <Avatar name="Ada Holm" photo={photos.ada} decorative /> },
  { title: 'Weekly news', description: 'Every Monday', action: 'Join', leading: <Icon name="info" size={32} /> },
]

function Suggestions() {
  const [items, setItems] = useState(suggestions)
  const heading = useRef<HTMLHeadingElement>(null)

  return (
    <>
      <h2 ref={heading} tabIndex={-1} className="wa11y-h4" style={{ width: 'fit-content', marginBlockEnd: 16 }}>Suggestions</h2>
      <ul role="list" style={{ ...grid, gridTemplateColumns: '1fr' }}>
        {items.map(({ action, ...item }) => (
          <li key={item.title}>
            <CardHorizontal
              {...item}
              action={<Button type="secondary" aria-label={`${action} ${item.title}`}>{action}</Button>}
              onClose={() => {
                setItems(items.filter(({ title }) => title !== item.title))
                heading.current?.focus()
              }}
            />
          </li>
        ))}
      </ul>
    </>
  )
}

/** The buttons look short, and their full names say what they are for, such as "Join Blue Lake". */
export const Horizontal = meta.story({
  render: () => <Suggestions />,
  decorators: [(Story) => <div style={{ width: 400, maxWidth: 'calc(100vw - 48px)' }}><Story /></div>],
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('button', { name: 'Join Blue Lake' })).toHaveTextContent('Join')
    await userEvent.click(canvas.getByRole('button', { name: 'Close Blue Lake' }))
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
    await expect(canvas.getByRole('heading', { name: 'Suggestions' })).toHaveFocus()
  },
})

export const UserProfile = meta.story({
  render: () => (
    <div style={grid}>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile}>
          <Card title={`Open ${profile}`} description="A link card." href={`#${profile}`} />
        </div>
      ))}
    </div>
  ),
  decorators: [(Story) => <div style={{ width: 'calc(100vw - 48px)' }}><Story /></div>],
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })
export const FullDark = Full.extend({ globals: { theme: 'dark' } })
