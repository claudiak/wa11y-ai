import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { IconButton } from './IconButton'

const meta = preview.meta({
  title: 'Components/Button/Icon Button',
  component: IconButton,
  args: { icon: 'close', 'aria-label': 'Close dialog', onClick: fn() },
})

export const Primary = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Close dialog' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
    const { width, height } = button.getBoundingClientRect()
    await expect([width, height]).toEqual([44, 44])
  },
})

export const Secondary = meta.story({ args: { type: 'secondary' } })

export const Ghost = meta.story({ args: { type: 'ghost' } })

/** Change the name while it is loading, such as "Refreshing". */
export const Loading = meta.story({
  args: { icon: 'refresh', 'aria-label': 'Refreshing', loading: true },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Refreshing' })
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
    await expect(button).toHaveFocus()
    await expect(canvas.getByRole('status')).toHaveTextContent('Refreshing')
  },
})

export const UserProfile = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['light', 'dark'] as const).map((theme) => (
        <div key={theme} data-theme={theme} style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 16 }}>
          {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
            <div key={profile} data-profile={profile} style={{ display: 'flex', gap: 8 }}>
              <IconButton icon="add" aria-label={`Add (${theme}, ${profile})`} />
              <IconButton icon="download" type="secondary" aria-label={`Download (${theme}, ${profile})`} />
              <IconButton icon="close" type="ghost" aria-label={`Close (${theme}, ${profile})`} />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
})
