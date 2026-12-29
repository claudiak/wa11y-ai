import { useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { Link } from '../Link/Link'
import { Alert } from './Alert'

const meta = preview.meta({
  title: 'Components/Alert',
  component: Alert,
  args: {
    title: 'New working hours',
    description: 'From Monday we answer messages between 9:00 and 17:00.',
    onClose: fn(),
  },
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
})

export const Info = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('New working hours').closest('[role=status]')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Close: New working hours' }))
    await expect(args.onClose).toHaveBeenCalledOnce()
  },
})

export const Success = meta.story({
  args: { status: 'success', title: 'Your changes are saved', description: 'You can close this page.' },
})

export const Warning = meta.story({
  args: {
    status: 'warning',
    title: 'Your session ends in 5 minutes',
    description: 'Save your work to keep it.',
  },
})

export const Destructive = meta.story({
  args: {
    status: 'destructive',
    title: 'Your payment did not go through',
    description: 'Check your card details and try again.',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('Your payment did not go through')
  },
})

export const Neutral = meta.story({ args: { status: 'neutral' } })

export const WithAction = meta.story({
  args: { action: <Link href="#hours" type="standalone">See all hours</Link> },
})

export const TitleOnly = meta.story({ args: { description: undefined } })
export const WithoutClose = meta.story({ args: { onClose: undefined } })

/** For a message about a whole form. It gets focus, so it is read at once. */
export const GetsFocus = meta.story({
  args: {
    status: 'destructive',
    title: "The email and password don't match",
    description: 'Check both and try again, or reset your password.',
    onClose: undefined,
    sendCount: 1,
  },
  play: async ({ canvas }) => {
    const alert = canvas.getByRole('group', { name: "The email and password don't match" })
    await waitFor(() => expect(alert).toHaveFocus())
    // Focus already reads it, so it is not announced a second time.
    await expect(canvas.queryByRole('alert')).toBeNull()
  },
})

export const EveryStatusDark = meta.story({
  globals: { theme: 'dark' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['info', 'success', 'warning', 'destructive', 'neutral'] as const).map((status) => (
        <Alert {...args} key={status} status={status} title={`${status} alert`} />
      ))}
    </div>
  ),
})

/** The text goes into a region that is already in the page. After Close, focus goes to a control nearby. */
export const AppearsAndCloses = meta.story({
  render: function AppearsAndCloses(args) {
    const [open, setOpen] = useState(false)
    return (
      <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
        <Alert
          {...args}
          status="success"
          title="Your changes are saved"
          description={undefined}
          open={open}
          onClose={() => setOpen(false)}
        />
        <Button onClick={() => setOpen(true)}>Save changes</Button>
      </div>
    )
  },
  play: async ({ canvas, userEvent }) => {
    const save = canvas.getByRole('button', { name: 'Save changes' })
    await userEvent.click(save)
    await expect(canvas.getByText('Your changes are saved')).toBeVisible()
    canvas.getByRole('button', { name: 'Close: Your changes are saved' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.queryByText('Your changes are saved')).toBeNull()
    await waitFor(() => expect(save).toHaveFocus())
  },
})
