import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { mainLinks } from './example-links'
import { FloatingMenu } from './FloatingMenu'

const meta = preview.meta({
  title: 'Components/Navigation/Floating Menu',
  component: FloatingMenu,
  args: { links: mainLinks },
  decorators: [
    // Keeps it inside its own frame, so the examples do not cover each other.
    (Story) => (
      <div
        style={{
          position: 'relative',
          contain: 'layout',
          maxWidth: 375,
          minHeight: 112,
          background: 'var(--wa11y-surface-subtle)',
        }}
      >
        <Story />
      </div>
    ),
  ],
})

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const links = canvas.getAllByRole('link')
    await expect(links).toHaveLength(4)
    await expect(links[0]).toHaveAttribute('aria-current', 'page')
    for (const link of links) {
      await expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(56)
    }
    await userEvent.tab()
    await expect(links[0]).toHaveFocus()
  },
})

export const DefaultDark = Default.extend({ globals: { theme: 'dark' } })
export const LoggedIn = Default.extend({ globals: { profile: 'logged-in' } })
