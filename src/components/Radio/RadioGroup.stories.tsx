import { expect, fn } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { Radio } from './Radio'
import { RadioGroup } from './RadioGroup'

const meta = preview.meta({
  title: 'Components/Forms/Radio',
  component: RadioGroup,
  subcomponents: { Radio },
  args: {
    legend: 'How should we contact you?',
    helperText: 'Choose one option',
    onChange: fn(),
    children: [
      <Radio key="email" value="email" label="Email" />,
      <Radio key="phone" value="phone" label="Phone" />,
      <Radio key="text" value="text" label="Text message" />,
    ],
  },
})

export const Default = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const group = canvas.getByRole('radiogroup', { name: 'How should we contact you?' })
    await expect(group).toHaveAccessibleDescription('Choose one option')
    const email = canvas.getByRole('radio', { name: 'Email' })
    await userEvent.tab()
    await expect(email).toHaveFocus()
    await expect(getComputedStyle(email).outlineWidth).toBe('3px')
    await userEvent.click(canvas.getByText('Phone'))
    await expect(canvas.getByRole('radio', { name: 'Phone' })).toBeChecked()
    await expect(args.onChange).toHaveBeenCalledWith('phone')
    await expect(email.closest('label')!.getBoundingClientRect().height).toBe(44)
  },
})

export const Selected = meta.story({ args: { defaultValue: 'email' } })
export const Required = meta.story({ args: { required: true } })

/** One message for the whole group. */
export const ErrorState = meta.story({
  name: 'Error',
  args: { error: 'Error: choose how we should contact you' },
  play: async ({ canvas }) => {
    const group = canvas.getByRole('radiogroup')
    await expect(group).toHaveAttribute('aria-invalid', 'true')
    await expect(group).toHaveAccessibleDescription(
      'Error: choose how we should contact you Choose one option',
    )
  },
})

export const ErrorDark = ErrorState.extend({ name: 'Error, dark', globals: { theme: 'dark' } })
export const Success = meta.story({ args: { defaultValue: 'email', success: 'Saved' } })

/** People can reach the options, but pressing them changes nothing. */
export const ReadOnly = meta.story({
  args: { readOnly: true, defaultValue: 'email' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Phone'))
    await expect(canvas.getByRole('radio', { name: 'Email' })).toBeChecked()
    await expect(args.onChange).not.toHaveBeenCalled()
  },
})
