import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Link } from './Link'

const meta = preview.meta({
  title: 'Components/Link',
  component: Link,
  args: { href: '#guide', children: 'Read the guide' },
})

export const Inline = meta.story({
  render: (args) => (
    <p style={{ margin: 0 }}>
      New to wA11y? <Link {...args} /> before you start.
    </p>
  ),
  play: async ({ canvas, userEvent }) => {
    const link = canvas.getByRole('link', { name: 'Read the guide' })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(getComputedStyle(link).outlineWidth).toBe('3px')
    await expect(getComputedStyle(link).textDecorationLine).toBe('underline')
  },
})

export const Standalone = meta.story({
  args: { type: 'standalone' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link').getBoundingClientRect().height).toBe(44)
  },
})

/** The link name says that it opens a new tab. */
export const OpensInNewTab = meta.story({
  args: { opensInNewTab: true, type: 'standalone' },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Read the guide (opens in new tab)' })
    await expect(link).toHaveAttribute('target', '_blank')
  },
})

export const Dark = Inline.extend({ globals: { theme: 'dark' } })
