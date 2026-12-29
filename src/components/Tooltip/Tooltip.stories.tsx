import { expect, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { IconButton } from '../IconButton/IconButton'
import { Tooltip } from './Tooltip'

const meta = preview.meta({
  title: 'Components/Tooltip',
  component: Tooltip,
  args: {
    message: 'Everyone with the link can see it',
    children: <Button type="secondary">Share this page</Button>,
  },
  // Room for the tooltip on every side.
  decorators: [(Story) => <div style={{ padding: '72px 0', textAlign: 'center' }}><Story /></div>],
})

/** Shows on keyboard focus. Escape hides it, and focus stays on the control. */
export const Top = meta.story({
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Share this page' })
    await expect(button).toHaveAccessibleDescription('Everyone with the link can see it')
    const tooltip = canvas.getByText('Everyone with the link can see it')
    await expect(tooltip).not.toBeVisible()
    await userEvent.tab()
    await expect(tooltip).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect(tooltip).not.toBeVisible()
    await expect(button).toHaveFocus()
    await userEvent.hover(button)
    await waitFor(() => expect(tooltip).toBeVisible())
    // It stays while the pointer is over it.
    await userEvent.hover(tooltip)
    await new Promise((resolve) => setTimeout(resolve, 300))
    await expect(tooltip).toBeVisible()
  },
})

const show = Top.extend({
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('tooltip')).toBeVisible()
  },
})

export const Bottom = show.extend({ args: { position: 'bottom' } })
export const Left = show.extend({ args: { position: 'left' } })
export const Right = show.extend({ args: { position: 'right' } })
export const TitleAndMessage = show.extend({ args: { title: 'Public page' } })
export const Dark = TitleAndMessage.extend({ globals: { theme: 'dark' } })

/** Icon Button shows its name by itself. Screen readers hear the name only once. */
export const WithIconButton = meta.story({
  render: () => <IconButton icon="share" aria-label="Share this page" />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Share this page' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(canvas.getByText('Share this page')).toBeVisible()
    await expect(button).not.toHaveAccessibleDescription()
  },
})
