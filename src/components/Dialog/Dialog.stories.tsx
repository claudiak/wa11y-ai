import { useState } from 'react'
import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { TextField } from '../TextField/TextField'
import { Dialog, type DialogProps } from './Dialog'

const meta = preview.meta({
  title: 'Components/Dialog',
  component: Dialog,
  args: {
    title: 'Delete this file?',
    description: 'You can restore it from the bin for 30 days.',
    open: false,
    onClose: fn(),
    primaryButton: <Button status="destructive">Delete file</Button>,
    secondaryButton: <Button status="neutral" type="secondary">Keep file</Button>,
  },
  // Each dialog needs its own frame in the docs.
  parameters: { docs: { story: { inline: false, height: '420px' } } },
})

function Example({ trigger, ...args }: Partial<DialogProps> & { trigger: string }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>{trigger}</Button>
      <Dialog
        title="Delete this file?"
        description="You can restore it from the bin for 30 days."
        primaryButton={<Button status="destructive" onClick={close}>Delete file</Button>}
        secondaryButton={<Button status="neutral" type="secondary" onClick={close}>Keep file</Button>}
        {...args}
        open={open}
        onClose={close}
      />
    </>
  )
}

/** Escape and Close both close it, and focus returns to the button that opened it. */
export const DeleteFile = meta.story({
  render: () => <Example trigger="Delete" />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Delete' })
    await userEvent.click(trigger)
    const dialog = canvas.getByRole('dialog', { name: 'Delete this file?' })
    await expect(dialog).toHaveAccessibleDescription('You can restore it from the bin for 30 days.')
    await expect(dialog.contains(document.activeElement)).toBe(true)
    await userEvent.click(canvas.getByRole('button', { name: 'Close dialog' }))
    await expect(canvas.queryByRole('dialog')).toBeNull()
    await expect(trigger).toHaveFocus()
  },
})

export const Open = meta.story({ args: { open: true } })
/** To confirm something people can lose. Focus starts on the safe button. */
export const Confirming = meta.story({
  args: { open: true, role: 'alertdialog' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alertdialog', { name: 'Delete this file?' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Keep file' })).toHaveFocus()
  },
})

export const ConfirmingMobile = Confirming.extend({ globals: { viewport: { value: 'mobile1' } } })
export const OpenDark = Open.extend({ globals: { theme: 'dark' } })

export const WithContent = meta.story({
  args: {
    open: true,
    title: 'Rename file',
    description: undefined,
    children: <TextField label="File name" defaultValue="Report" />,
    primaryButton: <Button status="action">Rename file</Button>,
    secondaryButton: <Button status="action" type="secondary">Cancel</Button>,
  },
})

/** On a small screen or at high zoom, the content scrolls. */
export const LongContent = meta.story({
  args: {
    open: true,
    title: 'Before you continue',
    children: Array.from({ length: 20 }, (_, i) => (
      <p key={i} style={{ margin: 0 }}>Paragraph {i + 1} of a long message.</p>
    )),
  },
  play: async ({ canvas }) => {
    const { height } = canvas.getByRole('dialog').getBoundingClientRect()
    await expect(height).toBeLessThanOrEqual(window.innerHeight - 32)
  },
})
