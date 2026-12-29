import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Switch } from './Switch'

const meta = preview.meta({
  title: 'Components/Forms/Switch',
  component: Switch,
  args: { label: 'Email notifications', onChange: fn() },
})

export const Off = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const control = canvas.getByRole('switch', { name: 'Email notifications' })
    await expect(control.closest('label')!.getBoundingClientRect().height).toBe(44)
    await userEvent.tab()
    await expect(control).toHaveFocus()
    await expect(getComputedStyle(control).outlineWidth).toBe('3px')
    await userEvent.keyboard(' ')
    await expect(control).toBeChecked()
    await expect(canvas.getByText('On')).toBeVisible()
    await expect(canvas.getByText('Off')).not.toBeVisible()
    await expect(args.onChange).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByText('Email notifications'))
    await expect(control).not.toBeChecked()
    await expect(canvas.getByText('Off')).toBeVisible()
  },
})

export const On = meta.story({ args: { defaultChecked: true } })

/** On follows the User Profile. */
export const UserProfile = meta.story({
  render: (args) => (
    <>
      {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
        <div key={profile} data-profile={profile}>
          <Switch {...args} label={profile} defaultChecked />
        </div>
      ))}
    </>
  ),
})

export const UserProfileDark = UserProfile.extend({ globals: { theme: 'dark' } })

/** People can reach it, but pressing it changes nothing. */
export const ReadOnly = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', justifyItems: 'start' }}>
      <Switch {...args} readOnly defaultChecked />
      <Switch {...args} label="Text messages" readOnly />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const [on, off] = canvas.getAllByRole('switch')
    await userEvent.click(on)
    await userEvent.click(off)
    await expect(on).toBeChecked()
    await expect(off).not.toBeChecked()
    await expect(on).toHaveAttribute('aria-readonly', 'true')
    await expect(args.onChange).not.toHaveBeenCalled()
  },
})

export const LongLabel = meta.story({
  args: { label: 'Tell me by email when somebody comments on one of my projects' },
  decorators: [(Story) => <div style={{ maxWidth: 260 }}><Story /></div>],
})
