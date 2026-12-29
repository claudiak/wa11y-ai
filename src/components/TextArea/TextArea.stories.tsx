import { expect, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { TextArea } from './TextArea'

const message = 'Hello! I saw your portfolio and would like to talk about a new project.'

const meta = preview.meta({
  title: 'Components/Forms/Text Area',
  component: TextArea,
  args: { label: 'Message', helperText: 'Include your email', maxLength: 500 },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
})

/** Screen readers hear the count after a pause in typing, not on every key. */
export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Message' })
    await userEvent.tab()
    await expect(input).toHaveFocus()
    await userEvent.keyboard('Hello{Enter}you')
    await expect(input).toHaveValue('Hello\nyou')
    await expect(input).toHaveAccessibleDescription('Include your email 9 of 500 characters')
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement()
    await waitFor(
      () => expect(canvas.getByRole('status')).toHaveTextContent('9 of 500 characters'),
      { timeout: 2000 },
    )
    await expect(input.getBoundingClientRect().height).toBeGreaterThanOrEqual(120)
  },
})

export const Placeholder = meta.story({ args: { placeholder: 'Tell us about your project' } })
export const Filled = meta.story({ args: { defaultValue: message } })

export const ErrorState = meta.story({
  name: 'Error',
  args: { defaultValue: message, error: 'Error: add your email so we can reply' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toBeInvalid()
  },
})

export const ErrorDark = ErrorState.extend({ name: 'Error, dark', globals: { theme: 'dark' } })

/** Nothing is cut off. The error says how much to remove. */
export const PastTheLimit = meta.story({
  args: { maxLength: 60, defaultValue: message, error: 'Error: remove 11 characters' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox')).toHaveValue(message)
    await expect(canvas.getByText('71 of 60 characters')).toBeVisible()
  },
})

export const ReadOnly = meta.story({ args: { readOnly: true, defaultValue: message } })
