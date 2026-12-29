import { useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from './Button'

const meta = preview.meta({
  title: 'Components/Button/Button',
  component: Button,
  args: { children: 'Save', onClick: fn() },
})

const statuses = [
  ['user-profile', 'Join the community'],
  ['action', 'Save changes'],
  ['success', 'Approve request'],
  ['warning', 'Pause account'],
  ['destructive', 'Delete file'],
  ['neutral', 'Show details'],
] as const

const row = { display: 'flex', flexWrap: 'wrap', gap: 16 } as const

export const Primary = meta.story({
  args: { leadingIcon: 'save' },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Save' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(getComputedStyle(button).outlineWidth).toBe('3px')
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
    await expect(button.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
  },
})

export const Secondary = meta.story({ args: { type: 'secondary', leadingIcon: 'save' } })

export const TrailingIcon = meta.story({
  args: { children: 'Continue', trailingIcon: 'arrow-forward' },
})

export const Status = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['primary', 'secondary'] as const).map((type) => (
        <div key={type} style={row}>
          {statuses.map(([status, label]) => (
            <Button key={status} status={status} type={type}>
              {label}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
})

export const StatusDark = Status.extend({ globals: { theme: 'dark' } })

export const UserProfile = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['light', 'dark'] as const).map((theme) => (
        <div key={theme} data-theme={theme} style={{ ...row, padding: 16 }}>
          {(['public', 'logged-in', 'admin', 'neutral'] as const).map((profile) => (
            <div key={profile} data-profile={profile} style={row}>
              <Button>{`Save ${profile}`}</Button>
              <Button type="secondary">{`Edit ${profile}`}</Button>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const background = (name: string) =>
      canvas.getAllByRole('button', { name }).map((b) => getComputedStyle(b).backgroundColor)
    // Light first, then dark.
    await expect(background('Save public')).toEqual(['rgb(158, 78, 94)', 'rgb(214, 138, 156)'])
    await expect(background('Save admin')).toEqual(['rgb(85, 103, 82)', 'rgb(166, 176, 157)'])
  },
})

/** A dark area keeps the profile of the page around it. */
export const DarkAreaInsideAdmin = meta.story({
  args: { children: 'Save' },
  render: (args) => (
    <div data-profile="admin">
      <div data-theme="dark" style={{ padding: 16 }}>
        <Button {...args} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const { backgroundColor } = getComputedStyle(canvas.getByRole('button'))
    await expect(backgroundColor).toBe('rgb(166, 176, 157)')
  },
})

/** Focus stays on the button, and pressing it does nothing. */
export const Loading = meta.story({
  args: { children: 'Saving', loading: true },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Saving' })
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await userEvent.click(button)
    await expect(args.onClick).not.toHaveBeenCalled()
    await expect(button).toHaveFocus()
    await expect(button).toBeEnabled()
  },
})

function SaveExample() {
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle')
  return (
    <Button
      status="action"
      leadingIcon="save"
      loading={state === 'saving'}
      resultMessage="Saved"
      onClick={() => {
        setState('saving')
        setTimeout(() => setState('saved'), 1200)
      }}
    >
      {state === 'saving' ? 'Saving' : 'Save'}
    </Button>
  )
}

/** Press Save. Screen readers hear "Saving", then "Saved". */
export const LoadingAndResult = meta.story({
  render: () => <SaveExample />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Save' })
    await userEvent.click(button)
    await expect(await canvas.findByRole('button', { name: 'Saving' })).toHaveFocus()
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Saving'))
    await expect(await canvas.findByRole('button', { name: 'Save' }, { timeout: 3000 })).toHaveFocus()
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Saved'))
  },
})

/** Long labels wrap, and very long words break instead of leaving the screen. */
export const LongLabel = meta.story({
  args: { children: 'Donaudampfschifffahrtsgesellschaftskapitän speichern', leadingIcon: 'save' },
  render: (args) => (
    <div style={{ width: 200 }}>
      <Button {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button')
    await expect(button.scrollWidth).toBeLessThanOrEqual(200)
    await expect(button.getBoundingClientRect().width).toBeLessThanOrEqual(200)
  },
})
