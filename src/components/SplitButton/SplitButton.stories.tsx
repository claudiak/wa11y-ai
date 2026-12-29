import { useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { SplitButton } from './SplitButton'

const saveACopy = fn()

const meta = preview.meta({
  title: 'Components/Button/Split Button',
  component: SplitButton,
  args: {
    label: 'Save',
    menuLabel: 'More save options',
    onClick: fn(),
    items: [
      { label: 'Save a copy', onSelect: saveACopy },
      { label: 'Save as template', onSelect: fn() },
      { label: 'Export', onSelect: fn() },
    ],
  },
  // Room for the open menu.
  decorators: [(Story) => <div style={{ minHeight: 240 }}><Story /></div>],
})

export const Primary = meta.story({
  args: { leadingIcon: 'save' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Save' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledOnce()
    await userEvent.tab()
    const menuButton = canvas.getByRole('button', { name: 'More save options' })
    await expect(menuButton).toHaveFocus()
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
  },
})

export const Secondary = meta.story({ args: { type: 'secondary' } })
export const UserProfile = meta.story({ args: { status: 'user-profile' } })
export const Neutral = meta.story({ args: { status: 'neutral' } })

export const Open = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'More save options' }))
    await expect(canvas.getByRole('menu', { name: 'More save options' })).toBeVisible()
    await expect(canvas.getByRole('menuitem', { name: 'Save a copy' })).toHaveFocus()
  },
})

export const OpenDark = Open.extend({ globals: { theme: 'dark' } })

/** Down Arrow opens the menu, arrows move, Escape closes, Enter chooses. */
export const Keyboard = meta.story({
  play: async ({ canvas, userEvent }) => {
    saveACopy.mockClear()
    const menuButton = canvas.getByRole('button', { name: 'More save options' })
    const item = (name: string) => canvas.getByRole('menuitem', { name })

    menuButton.focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect(item('Save a copy')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect(item('Save as template')).toHaveFocus()
    await userEvent.keyboard('{End}')
    await expect(item('Export')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect(item('Save a copy')).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    await expect(item('Export')).toHaveFocus()
    await userEvent.keyboard('{Home}')
    await expect(item('Save a copy')).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('menu')).toBeNull()
    await expect(menuButton).toHaveFocus()

    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')
    await expect(saveACopy).toHaveBeenCalledOnce()
    await expect(menuButton).toHaveFocus()

    await userEvent.keyboard('{ArrowDown}')
    await userEvent.tab()
    await waitFor(() => expect(canvas.queryByRole('menu')).toBeNull())
  },
})

function SortExample() {
  const [sort, setSort] = useState('Newest first')
  return (
    <SplitButton
      label="Sort"
      menuLabel="Choose the order"
      onClick={() => {}}
      items={['Newest first', 'Oldest first'].map((label) => ({
        label,
        selected: label === sort,
        onSelect: () => setSort(label),
      }))}
    />
  )
}

/** When the menu is a choice, the selected item has a check mark. */
export const SelectedItem = meta.story({
  render: () => <SortExample />,
  play: async ({ canvas, userEvent }) => {
    const menuButton = canvas.getByRole('button', { name: 'Choose the order' })
    await userEvent.click(menuButton)
    await userEvent.click(canvas.getByRole('menuitemradio', { name: 'Oldest first' }))
    await userEvent.click(menuButton)
    await expect(canvas.getByRole('menuitemradio', { name: 'Oldest first' })).toBeChecked()
    await expect(canvas.getByRole('menuitemradio', { name: 'Newest first' })).not.toBeChecked()
  },
})

/** Only the main action is loading. The menu still opens. */
export const Loading = meta.story({
  args: { label: 'Saving', loading: true },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Saving' }))
    await expect(args.onClick).not.toHaveBeenCalled()
    await expect(canvas.getByRole('status')).toHaveTextContent('Saving')
    await userEvent.click(canvas.getByRole('button', { name: 'More save options' }))
    await expect(canvas.getByRole('menu')).toBeVisible()
  },
})
