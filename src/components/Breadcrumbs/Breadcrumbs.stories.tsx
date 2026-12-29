import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Breadcrumbs } from './Breadcrumbs'

const meta = preview.meta({
  title: 'Components/Breadcrumbs',
  component: Breadcrumbs,
  args: {
    items: [
      { label: 'Home', href: '#home' },
      { label: 'Components', href: '#components' },
      { label: 'Forms', href: '#forms' },
    ],
    current: 'Dropdown',
  },
})

/** Make the window narrow to see the compact view. */
export const Auto = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Breadcrumbs' })).toBeVisible()
  },
})

/** On a narrow page it moves to a new line. */
export const Full = meta.story({
  args: { view: 'full' },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4)
    const links = canvas.getAllByRole('link')
    await expect(links).toHaveLength(3)
    await expect(canvas.getByText('Dropdown')).toHaveAttribute('aria-current', 'page')
    for (const link of links) {
      const { width, height } = link.getBoundingClientRect()
      await expect(Math.min(width, height)).toBeGreaterThanOrEqual(44)
    }
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'Home' })).toHaveFocus()
  },
})

export const Compact = meta.story({
  args: { view: 'compact' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Back to Forms' })).toHaveAttribute('href', '#forms')
  },
})

export const UserProfile = meta.story({
  args: { view: 'full' },
  render: (args) => (
    <>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile}>
          <Breadcrumbs {...args} label={`Breadcrumbs, ${profile}`} />
        </div>
      ))}
    </>
  ),
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })
