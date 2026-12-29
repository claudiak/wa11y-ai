import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { sidebarItems } from './example-links'
import { Sidebar } from './Sidebar'

const meta = preview.meta({
  title: 'Components/Navigation/Sidebar',
  component: Sidebar,
  args: { items: sidebarItems },
})

export const Full = meta.story({
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole('button', { name: 'Recordings' })
    await expect(canvas.queryByRole('link', { name: 'School' })).toBeNull()
    group.focus()
    await userEvent.keyboard('{Enter}')
    await expect(group).toHaveAttribute('aria-expanded', 'true')
    await expect(group).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'Business' })).toHaveFocus()
  },
})

/** Icons with a Tooltip. Opening a group makes the menu wide again. */
export const Narrow = meta.story({
  args: { defaultNarrow: true },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('link', { name: 'Analytics' })).toBeVisible()
    canvas.getByRole('button', { name: 'Make menu wide' }).focus()
    await userEvent.keyboard('{Enter}')
    const size = canvas.getByRole('button', { name: 'Make menu narrow' })
    await expect(size).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button', { name: 'Make menu wide' })).toHaveFocus()
    canvas.getByRole('button', { name: 'Recordings' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button', { name: 'Recordings' })).toHaveFocus()
    await expect(canvas.getByRole('link', { name: 'School' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Make menu narrow' }))
  },
})

const inGroup = sidebarItems.map((item) =>
  'items' in item
    ? { ...item, items: item.items.map((link) => ({ ...link, current: link.label === 'School' })) }
    : { ...item, current: false },
)

/** A group with the current page starts open. When it is closed, the group keeps the mark. */
export const CurrentPageInGroup = meta.story({
  args: { items: inGroup },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'School' })).toHaveAttribute('aria-current', 'page')
  },
})

export const UserProfile = meta.story({
  render: ({ items }) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile}>
          <Sidebar items={items.slice(0, 3)} label={`Your space, ${profile}`} canResize={false} />
        </div>
      ))}
    </div>
  ),
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })
