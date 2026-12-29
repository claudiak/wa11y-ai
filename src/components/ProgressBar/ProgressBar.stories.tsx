import { useState } from 'react'
import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Button } from '../Button/Button'
import { ProgressBar } from './ProgressBar'

const meta = preview.meta({
  title: 'Components/Progress Bar',
  component: ProgressBar,
  args: { label: 'Uploading files', helperText: '3 files' },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
})

export const Default = meta.story({
  args: { value: 50 },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Uploading files' })
    await expect(bar).toHaveAttribute('aria-valuenow', '50')
    await expect(bar).toHaveAccessibleDescription('3 files')
    await expect(canvas.getByText('50%')).toBeVisible()
  },
})

export const Amounts = meta.story({
  render: (args) => (
    <div style={{ display: 'grid', gap: 24 }}>
      {[0, 25, 50, 75].map((value) => (
        <ProgressBar key={value} {...args} value={value} label={`Uploading file ${value / 25 + 1}`} />
      ))}
    </div>
  ),
})

export const Complete = meta.story({
  args: { value: 100, completeMessage: 'All files are uploaded' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('All files are uploaded')).toBeVisible()
    await expect(canvas.queryByText('3 files')).toBeNull()
  },
})

export const WithError = meta.story({
  name: 'Error',
  args: { value: 40, error: 'Error: the upload stopped. Try again' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('Error: the upload stopped. Try again')
  },
})

/** The amount is not known, so no number shows. With reduced motion on, the bar stays still. */
export const UnknownAmount = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow')
    await expect(canvas.queryByText(/%/)).toBeNull()
  },
})

export const WithoutHelperText = meta.story({ args: { value: 50, helperText: undefined } })

function Upload() {
  const [value, setValue] = useState(0)
  return (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <div style={{ width: '100%' }}>
        <ProgressBar label="Uploading files" value={value} helperText="3 files" completeMessage="All files are uploaded" />
      </div>
      <Button type="secondary" onClick={() => setValue(value === 100 ? 0 : value + 25)}>
        {value === 100 ? 'Start again' : 'Add 25%'}
      </Button>
    </div>
  )
}

/** Press the button until 100%. Screen readers hear only the end. */
export const UntilTheEnd = meta.story({
  render: () => <Upload />,
  play: async ({ canvas, userEvent }) => {
    const add = canvas.getByRole('button', { name: 'Add 25%' })
    for (let i = 0; i < 4; i += 1) await userEvent.click(add)
    await expect(canvas.getByText('All files are uploaded').closest('[role="status"]')).toBeVisible()
  },
})

export const AmountsDark = Amounts.extend({ globals: { theme: 'dark' } })
export const CompleteDark = Complete.extend({ globals: { theme: 'dark' } })
export const ErrorDark = WithError.extend({ globals: { theme: 'dark' } })
