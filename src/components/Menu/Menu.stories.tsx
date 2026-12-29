import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Menu } from './Menu'
import { MenuItem } from './MenuItem'

const meta = preview.meta({
  title: 'Components/Button/Menu',
  component: Menu,
  args: { 'aria-labelledby': 'file-button', onEscape: fn(), children: null },
  // In a page, the button that opened the menu names it.
  decorators: [
    (Story) => (
      <>
        <p id="file-button" className="wa11y-label">File options</p>
        <Story />
      </>
    ),
  ],
})

export const Actions = meta.story({
  render: (args) => (
    <Menu {...args}>
      <MenuItem leadingIcon="save">Save a copy</MenuItem>
      <MenuItem leadingIcon="download">Download</MenuItem>
    </Menu>
  ),
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('menuitem', { name: 'Save a copy' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect(canvas.getByRole('menuitem', { name: 'Download' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect(args.onEscape).toHaveBeenCalledOnce()
  },
})

export const Choice = meta.story({
  render: (args) => (
    <Menu {...args}>
      <MenuItem selected>Newest first</MenuItem>
      <MenuItem selected={false}>Oldest first</MenuItem>
    </Menu>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('menuitemradio', { name: 'Newest first' })).toBeChecked()
  },
})
