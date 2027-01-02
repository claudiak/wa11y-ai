import { useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { AvatarListing } from '../Avatar/AvatarListing'
import { photos } from '../Avatar/example-photo'
import { Button } from '../Button/Button'
import { Skeleton } from './Skeleton'

const meta = preview.meta({
  title: 'Components/Skeleton',
  component: Skeleton,
  args: { label: 'Loading your files' },
  argTypes: { children: { control: false } },
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
})

/** The shapes are hidden from screen readers. They hear the message instead. */
export const Text = meta.story({
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading your files')
    await expect(canvasElement.querySelector('[aria-busy="true"]')).toBeVisible()
    await expect(canvasElement.querySelector('.wa11y-skeleton')).toHaveAttribute('aria-hidden', 'true')
  },
})

export const AvatarListingShape = meta.story({
  name: 'Avatar Listing',
  args: { type: 'avatar-listing', label: 'Loading people', count: 3 },
})

export const Card = meta.story({
  args: { type: 'card', label: 'Loading courses' },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
})

export const Table = meta.story({ args: { type: 'table', label: 'Loading your team' } })

function People() {
  const [loading, setLoading] = useState(true)
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <Button type="secondary" onClick={() => setLoading(!loading)}>
        {loading ? 'Finish loading' : 'Load again'}
      </Button>
      <Skeleton type="avatar-listing" count={2} label="Loading people" loading={loading} resultMessage="2 people loaded">
        <ul role="list" style={{ display: 'grid', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
          <li><AvatarListing name="Ada Holm" photo={photos.ada} description="Designer" /></li>
          <li><AvatarListing name="Luna Prado" photo={photos.luna} description="Developer" /></li>
        </ul>
      </Skeleton>
    </div>
  )
}

/** The content arrives in the same place, focus does not move, and the result is announced. */
export const UntilLoaded = meta.story({
  render: () => <People />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Finish loading' }))
    await expect(canvas.getByText('2 people loaded')).toHaveRole('status')
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
    await expect(canvasElement.querySelector('[aria-busy="true"]')).toBeNull()
    await expect(canvas.getByRole('button', { name: 'Load again' })).toHaveFocus()
  },
})

export const CardDark = Card.extend({ globals: { theme: 'dark' } })
export const TableDark = Table.extend({ globals: { theme: 'dark' } })
